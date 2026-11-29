import { NextResponse } from 'next/server';

const PAQUETES_DB: Record<string, { clienteEmail: string; descripcion: string; estado: string; ubicacion: string; actualizacion: string }> = {
  'PKG-101': {
    clienteEmail: 'cliente@correo.com',
    descripcion: 'Caja mediana - Repuestos',
    estado: 'En ruta de entrega',
    ubicacion: 'Centro de Distribución Managua',
    actualizacion: 'Hoy, 10:30 AM',
  },
  'PKG-102': {
    clienteEmail: 'cliente@correo.com',
    descripcion: 'Sobre - Documentos legales',
    estado: 'Entregado',
    ubicacion: 'Recepción Principal',
    actualizacion: 'Ayer, 04:15 PM',
  },
  'PKG-205': {
    clienteEmail: 'invitado@correo.com',
    descripcion: 'Paquete pequeño - Electrónica',
    estado: 'En tránsito',
    ubicacion: 'Aduana / Tránsito Terrestre',
    actualizacion: 'Hoy, 08:00 AM',
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const guia = searchParams.get('guia')?.toUpperCase().trim();
  const email = searchParams.get('email')?.toLowerCase().trim();

  if (email) {
    const misPaquetes = Object.entries(PAQUETES_DB)
      .filter(([, data]) => data.clienteEmail === email)
      .map(([codigo, data]) => ({ codigo, ...data }));

    return NextResponse.json({ paquetes: misPaquetes });
  }

  if (!guia) {
    return NextResponse.json({ error: 'Debes ingresar un código de guía.' }, { status: 400 });
  }

  const paquete = PAQUETES_DB[guia];

  if (!paquete) {
    return NextResponse.json({ error: `No se encontró información para la guía ${guia}.` }, { status: 404 });
  }

  return NextResponse.json({ codigo: guia, ...paquete });
}
