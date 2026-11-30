// src/config/agencia.ts

export const NOMBRE_AGENCIA = 'Connect Global Logistic';
export const SIGLAS_AGENCIA = 'CGL';
export const ESLOGAN_AGENCIA = 'Tu conexión con el mundo';
export const INSTAGRAM_HANDLE = '@connectgloballogistic.ni';
export const CORREO_AGENCIA = 'info@connectgloballogistic.ni';

export const WHATSAPP_NUMERO = '50582277568';
export const WHATSAPP_DISPLAY = '+505 8227 7568';

export function crearEnlaceWhatsApp(mensaje: string): string {
  const textoCompleto = `${mensaje}\n\n— Enviado desde la página web de ${NOMBRE_AGENCIA} (${SIGLAS_AGENCIA})`;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoCompleto)}`;
}

export interface PaisRecepcion {
  id: string;
  nombre: string;
  bandera: string;
  tarifaAerea: number | null;
  tarifaMaritima: number | null;
  direcciones: Array<{
    modalidad: 'Aéreo' | 'Marítimo';
    direccion: string;
    ciudadEstadoZip: string;
    detalle: string;
  }>;
}

// Puedes agregar nuevos países aquí fácilmente en el futuro
export const PAISES_RECEPCION: PaisRecepcion[] = [
  {
    id: 'us',
    nombre: 'Estados Unidos',
    bandera: '🇺🇸',
    tarifaAerea: 6.5,
    tarifaMaritima: 2.5,
    direcciones: [
      {
        modalidad: 'Aéreo',
        direccion: '8534 NW 70TH ST',
        ciudadEstadoZip: 'MIAMI, FL 33166',
        detalle: 'Recepción de paquetería express y carga aérea hacia Nicaragua.',
      },
      {
        modalidad: 'Marítimo',
        direccion: '8538 NW 70TH ST',
        ciudadEstadoZip: 'MIAMI, FL 33166',
        detalle: 'Recepción de cajas consolidadas y carga marítima hacia Nicaragua.',
      },
    ],
  },
  {
    id: 'cn',
    nombre: 'China',
    bandera: '🇨🇳',
    tarifaAerea: null,
    tarifaMaritima: null,
    direcciones: [
      {
        modalidad: 'Aéreo',
        direccion: 'Bodega Internacional China — Carga Aérea',
        ciudadEstadoZip: 'Solicita tu código de casillero por WhatsApp',
        detalle: 'Importación aérea directa desde proveedores en China hacia Nicaragua.',
      },
      {
        modalidad: 'Marítimo',
        direccion: 'Bodega Internacional China — Carga Marítima',
        ciudadEstadoZip: 'Solicita tu código de casillero por WhatsApp',
        detalle: 'Consolidación marítima de mercancía y compras al por mayor desde China.',
      },
    ],
  },
];
