import { NextResponse } from 'next/server';

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

function detectarSiFueEntregado(htmlTexto: string): boolean {
  const limpio = htmlTexto
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

  if (
    limpio.includes('no entregado') ||
    limpio.includes('not delivered') ||
    limpio.includes('undelivered')
  ) {
    return false;
  }

  const patronesEntrega = [
    /\bentregado\b/i,
    /\bdelivered\b/i,
    /\bentrega realizada\b/i,
    /\bentregada\b/i,
    /\breceived by\b/i,
  ];

  return patronesEntrega.some((regex) => regex.test(limpio));
}

function extraerCamposFormulario(html: string, guia: string): URLSearchParams {
  const params = new URLSearchParams();
  const inputRegex = /<input\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  let campoTextoAsignado = false;

  while ((match = inputRegex.exec(html)) !== null) {
    const tag = match[0];
    const nameMatch = tag.match(/\bname\s*=\s*["']?([^"'\s>]+)["']?/i);
    if (!nameMatch) continue;

    const name = nameMatch[1];
    const typeMatch = tag.match(/\btype\s*=\s*["']?([^"'\s>]+)["']?/i);
    const type = (typeMatch ? typeMatch[1] : 'text').toLowerCase();
    const valMatch = tag.match(/\bvalue\s*=\s*["']([^"']*)["']/i);
    const value = valMatch ? valMatch[1] : '';

    if (type === 'text' || type === 'search') {
      params.set(name, guia);
      campoTextoAsignado = true;
    } else if (type === 'hidden' || type === 'submit') {
      params.set(name, value);
    }
  }

  // Asegurar nombres estándar de CargoTrack si no se detectaron dinámicamente
  if (!campoTextoAsignado) {
    params.set('track', guia);
  }
  if (!params.has('track')) params.set('track', guia);
  if (!params.has('tracking')) params.set('tracking', guia);

  return params;
}

async function consultarGuiaEnMotor(guia: string): Promise<'Entregado' | 'No entregado'> {
  try {
    // 1. Obtener sesión inicial (ASPSESSIONID) y estructura del formulario
    const resInit = await fetch(TRACKING_ENGINE_URL, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      cache: 'no-store',
    });

    const htmlInit = await resInit.text();
    const rawCookies =
      typeof resInit.headers.getSetCookie === 'function'
        ? resInit.headers.getSetCookie()
        : resInit.headers.get('set-cookie')
        ? [resInit.headers.get('set-cookie') as string]
        : [];

    const cookieHeader = rawCookies
      .map((c) => c.split(';')[0].trim())
      .filter(Boolean)
      .join('; ');

    const formBody = extraerCamposFormulario(htmlInit, guia);

    // 2. Enviar consulta POST con cookie de sesión y Referer
    const resPost = await fetch(TRACKING_ENGINE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Origin: 'https://everest.cargotrack.net',
        Referer: TRACKING_ENGINE_URL,
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      body: formBody.toString(),
      cache: 'no-store',
    });

    const htmlPost = await resPost.text();
    if (detectarSiFueEntregado(htmlPost)) {
      return 'Entregado';
    }

    // 3. Respaldo por GET con cookie y Referer
    const resGet = await fetch(
      `${TRACKING_ENGINE_URL}?track=${encodeURIComponent(guia)}`,
      {
        method: 'GET',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Referer: TRACKING_ENGINE_URL,
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        cache: 'no-store',
      }
    );

    const htmlGet = await resGet.text();
    if (detectarSiFueEntregado(htmlGet)) {
      return 'Entregado';
    }

    return 'No entregado';
  } catch {
    return 'No entregado';
  }
}

export async function POST(req: Request) {
  try {
    const { guias } = await req.json();

    if (!Array.isArray(guias) || guias.length === 0) {
      return NextResponse.json({ resultados: {} });
    }

    const guiasUnicas = Array.from(
      new Set(
        guias
          .filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
          .map((g) => g.trim().toUpperCase())
      )
    ).slice(0, 40);

    const pares = await Promise.all(
      guiasUnicas.map(async (guia) => {
        const estado = await consultarGuiaEnMotor(guia);
        return [guia, estado] as const;
      })
    );

    const resultados: Record<string, 'Entregado' | 'No entregado'> = {};
    for (const [guia, estado] of pares) {
      resultados[guia] = estado;
    }

    return NextResponse.json({ resultados });
  } catch (error) {
    console.error('Error escaneando trackings:', error);
    return NextResponse.json(
      { error: 'No se pudo completar el escaneo en tiempo real.' },
      { status: 500 }
    );
  }
}
