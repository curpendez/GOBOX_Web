export const TARIFAS_ESTANDAR_LB: Record<string, Record<string, number>> = {
  'Estados Unidos': {
    'Aéreo': 7.50,
    'Marítimo': 3.50,
  },
  'China': {
    'Aéreo': 14.00,
    'Marítimo': 6.50,
  },
};

export function obtenerTarifaPorLibra(params: {
  pais_origen?: string | null;
  tipo_envio?: string | null;
  descuento_activo?: boolean | null;
  tarifa_personalizada?: number | null;
}): number {
  if (
    params.descuento_activo &&
    params.tarifa_personalizada !== null &&
    params.tarifa_personalizada !== undefined &&
    !Number.isNaN(Number(params.tarifa_personalizada))
  ) {
    return Number(params.tarifa_personalizada);
  }

  const origen =
    params.pais_origen === 'China' ? 'China' : 'Estados Unidos';
  const via = params.tipo_envio === 'Marítimo' ? 'Marítimo' : 'Aéreo';

  return TARIFAS_ESTANDAR_LB[origen]?.[via] ?? 7.50;
}

export function calcularMontoTotal(params: {
  libras?: number | null;
  pais_origen?: string | null;
  tipo_envio?: string | null;
  descuento_activo?: boolean | null;
  tarifa_personalizada?: number | null;
}): {
  tarifaLb: number;
  total: number | null;
  tieneDescuento: boolean;
} {
  const tieneDescuento = Boolean(
    params.descuento_activo &&
      params.tarifa_personalizada !== null &&
      params.tarifa_personalizada !== undefined
  );
  const tarifaLb = obtenerTarifaPorLibra(params);

  if (
    params.libras === null ||
    params.libras === undefined ||
    Number.isNaN(Number(params.libras))
  ) {
    return { tarifaLb, total: null, tieneDescuento };
  }

  const total = Number((Number(params.libras) * tarifaLb).toFixed(2));
  return { tarifaLb, total, tieneDescuento };
}
