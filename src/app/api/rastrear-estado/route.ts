import { NextResponse } from 'next/server';

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';
const TIMEOUT_MS = 4500;
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutos

// Caché en memoria para respuestas inmediatas si recargan la página
const cacheEstados = new Map<
  string,
  { estado: 'Entregado' | 'No entregado'; expira: number }
>();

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

  return /\b(entregado|delivered|entrega realizada|entregada|received by)\b/i.test(
    limpio
  );
}

async function fetchConTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: 'no-store',
    });
  } finally {
    clearTimeout(id);
  }
}

function extraerCamposBase(html: string): {
  campoGuia: string;
  extras: Record<string, string>;
} {
  const extras: Record<string, string> = {};
  let campoGuia = 'track';
  const inputRegex = /<input\b[^>]*>/gi;
  let match: RegExpExecArray | null;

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
      campoGuia = name;
    } else if (type === 'hidden' || type === 'submit') {
      extras[name] = value;
    }
  }

  return { campoGuia, extras };
}

async function obtenerSesionCompartida(): Promise<{
  cookieHeader: string;
  campoGuia: string;
  extras: Record<string, string>;
}> {
  try {
    const resInit = await fetchConTimeout(
      TRACKING_ENGINE_URL,
      {
        method: 'GET',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      },
      3500
    );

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

    const { campoGuia, extras } = extraerCamposBase(htmlInit);
    return { cookieHeader, campoGuia, extras };
  } catch {
    return { cookieHeader: '', campoGuia: 'track', extras: {} };
  }
}

async function consultarGuiaRapida(
  guia: string,
  sesion: {
    cookieHeader: string;
    campoGuia: string;
    extras: Record<string, string>;
  }
): Promise<'Entregado' | 'No entregado'> {
  try {
    const formBody = new URLSearchParams(sesion.extras);
    formBody.set(sesion.campoGuia, guia);
    if (!formBody.has('track')) formBody.set('track', guia);
    if (!formBody.has('tracking')) formBody.set('tracking', guia);

    const resPost = await fetchConTimeout(TRACKING_ENGINE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Origin: 'https://everest.cargotrack.net',
        Referer: TRACKING_ENGINE_URL,
        ...(sesion.cookieHeader ? { Cookie: sesion.cookieHeader } : {}),
      },
      body: formBody.toString(),
    });

    const htmlPost = await resPost.text();
    const estado: 'Entregado' | 'No entregado' = detectarSiFueEntregado(htmlPost)
      ? 'Entregado'
      : 'No entregado';

    cacheEstados.set(guia, {
      estado,
      expira: Date.now() + CACHE_TTL_MS,
    });

    return estado;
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

    const ahora = Date.now();
    const guiasUnicas = Array.from(
      new Set(
        guias
          .filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
          .map((g) => g.trim().toUpperCase())
      )
    ).slice(0, 40);

    const resultados: Record<string, 'Entregado' | 'No entregado'> = {};
    const pendientesDeRed: string[] = [];

    // 1. Resolver al instante las que ya están en caché
    for (const guia of guiasUnicas) {
      const enCache = cacheEstados.get(guia);
      if (enCache && enCache.expira > ahora) {
        resultados[guia] = enCache.estado;
      } else {
        pendientesDeRed.push(guia);
      }
    }

    // 2. Consultar en paralelo el resto usando 1 sola sesión compartida
    if (pendientesDeRed.length > 0) {
      const sesion = await obtenerSesionCompartida();
      const pares = await Promise.all(
        pendientesDeRed.map(async (guia) => {
          const estado = await consultarGuiaRapida(guia, sesion);
          return [guia, estado] as const;
        })
      );

      for (const [guia, estado] of pares) {
        resultados[guia] = estado;
      }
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
