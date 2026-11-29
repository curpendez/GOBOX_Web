import { NextRequest, NextResponse } from 'next/server';

const paquetesPorUsuario: Record<
  string,
  Array<{
    codigo: string;
    descripcion: string;
    estado: string;
    ubicacion: string;
    actualizacion: string;
  }>
> = {
  'cliente@connectlogistica.ni': [
    {
      codigo: 'CLG-1042',
      descripcion: 'Caja consolidada compras en línea',
      estado: 'En tránsito aéreo',
      ubicacion: 'Miami -> Managua',
      actualizacion: 'Hoy, 09:30 AM',
    },
  ],
};

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get('email')?.toLowerCase() || '';
  const paquetes = paquetesPorUsuario[email] || [];
  return NextResponse.json({ paquetes });
}
