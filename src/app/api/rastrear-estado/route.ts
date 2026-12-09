import { NextResponse } from 'next/server';

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

function detectarSiFueEntregado(htmlTexto: string): boolean {
  const limpio = htmlTexto
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

  // Evitar falsos positivos si dice explícitamente "no entregado" o "not delivered"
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
    /\bpod\b/i,
    /\breceived by\b/i,
  ];

  return patronesEntrega.some((regex) => regex.test(limpio));
}

async function consultarGuiaEnMotor(guia: string): Promise<'Entregado' | 'No entregado'> {
  try {
    const formBody = new URLSearchParams();
    formBody.append('track', guia);
    formBody.append('tracking', guia);
    formBody.append('guia', guia);

    const resPost = await fetch(TRACKING_ENGINE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (compatible; CGL-Tracker/1.0)',
      },
      body: formBody.toString(),
      cache: 'no-store',
    });

    const htmlPost = await resPost.text();
    if (detectarSiFueEntregado(htmlPost)) {
      return 'Entregado';
    }

    // Respaldo por GET en caso de que el motor responda por query string
    const resGet = await fetch(
      `${TRACKING_ENGINE_URL}?track=${encodeURIComponent(guia)}`,
      {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CGL-Tracker/1.0)',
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
