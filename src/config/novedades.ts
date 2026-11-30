// src/config/novedades.ts

export interface NovedadItem {
  id: string;
  titulo: string;
  categoria: 'Oferta' | 'Descuento' | 'Aviso' | 'Noticia';
  fecha: string;
  resumen: string;
  detalle: string;
  destacada?: boolean;
}

export const NOVEDADES_AGENCIA: NovedadItem[] = [
  {
    id: 'tarifas-usa-2026',
    titulo: 'Tarifas Preferenciales desde Estados Unidos',
    categoria: 'Descuento',
    fecha: 'Noviembre 2026',
    resumen: 'Importa tus compras desde Miami a $6.50/lb Aéreo y $2.50/lb Marítimo.',
    detalle:
      'Calculamos tu envío por libra exacta sin redondeos hacia arriba. Envía tus compras a nuestras bodegas en Miami y recíbelas rápido y seguro con Connect Global Logistic.',
    destacada: true,
  },
  {
    id: 'ruta-china',
    titulo: 'Importaciones Directas desde China',
    categoria: 'Noticia',
    fecha: 'Noviembre 2026',
    resumen: 'Ya puedes gestionar tus cargas aéreas y marítimas desde China con CGL.',
    detalle:
      'Cotiza tus pedidos al por mayor o compras personales desde China a través de nuestro cotizador en línea o escribiéndonos directamente por WhatsApp.',
  },
  {
    id: 'entrega-domicilio',
    titulo: 'Cobertura de Entrega en Todo el País',
    categoria: 'Aviso',
    fecha: 'Noviembre 2026',
    resumen: 'Retiro en Managua o envío hasta la puerta de tu casa en cualquier departamento.',
    detalle:
      'Al cotizar tu envío puedes seleccionar la opción de envío a domicilio y coordinar la entrega directamente con nuestro equipo de Connect Global Logistic.',
  },
];
