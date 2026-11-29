// src/app/cotizar/page.tsx
'use client';

import { useState } from 'react';
import { Calculator, MessageCircle, Globe, Home, User } from 'lucide-react';
import { PAISES_RECEPCION, crearEnlaceWhatsApp } from '@/config/agencia';
import {
  DEPARTAMENTOS_NICARAGUA,
  DISTRITOS_MANAGUA,
  LISTA_DEPARTAMENTOS,
} from '@/config/nicaragua';

export default function CotizarPage() {
  const [nombreCliente, setNombreCliente] = useState('');
  const [paisOrigenId, setPaisOrigenId] = useState<string>(PAISES_RECEPCION[0].id);
  const [modalidad, setModalidad] = useState<'aereo' | 'maritimo'>('aereo');
  const [peso, setPeso] = useState('1');

  const [departamento, setDepartamento] = useState<string>('Managua');
  const [municipio, setMunicipio] = useState<string>('Managua');
  const [distrito, setDistrito] = useState<string>(DISTRITOS_MANAGUA[0]);
  const [envioDomicilio, setEnvioDomicilio] = useState(false);

  const paisOrigen =
    PAISES_RECEPCION.find((p) => p.id === paisOrigenId) || PAISES_RECEPCION[0];

  const municipiosDisponibles = DEPARTAMENTOS_NICARAGUA[departamento] || [];
  const mostrarDistrito = departamento === 'Managua' && municipio === 'Managua';

  const manejarCambioDepartamento = (nuevoDepto: string) => {
    setDepartamento(nuevoDepto);
    const listaMunicipios = DEPARTAMENTOS_NICARAGUA[nuevoDepto] || [];
    const primerMunicipio = listaMunicipios[0] || '';
    setMunicipio(primerMunicipio);
    if (nuevoDepto === 'Managua' && primerMunicipio === 'Managua') {
      setDistrito(DISTRITOS_MANAGUA[0]);
    }
  };

  const manejarCambioMunicipio = (nuevoMunicipio: string) => {
    setMunicipio(nuevoMunicipio);
    if (departamento === 'Managua' && nuevoMunicipio === 'Managua') {
      setDistrito(DISTRITOS_MANAGUA[0]);
    }
  };

  const calcularTarifa = () => {
    const libras = Math.max(0, parseFloat(peso) || 0);
    if (modalidad === 'aereo') {
      return paisOrigen.tarifaAerea !== null ? (libras * paisOrigen.tarifaAerea).toFixed(2) : null;
    }
    return paisOrigen.tarifaMaritima !== null ? (libras * paisOrigen.tarifaMaritima).toFixed(2) : null;
  };

  const total = calcularTarifa();
  const esFueraDeManagua = departamento !== 'Managua' || municipio !== 'Managua';
  const requiereAcordar = envioDomicilio || esFueraDeManagua;

  const ubicacionCompleta = mostrarDistrito
    ? `${municipio} (${distrito}), ${departamento}`
    : `${municipio}, ${departamento}`;

  const etiquetaExtra = esFueraDeManagua
    ? envioDomicilio
      ? `+ envío a casa en ${municipio}, ${departamento} (a acordar)`
      : `+ envío a ${municipio}, ${departamento} (a acordar)`
    : '+ envío a domicilio (a acordar)';

  const textoEntrega = esFueraDeManagua
    ? `${envioDomicilio ? 'Envío a su casa' : 'Envío a destino'} en ${ubicacionCompleta} — costo de entrega a acordar`
    : envioDomicilio
      ? `Envío a su casa en ${ubicacionCompleta} — costo de entrega a acordar`
      : `Retiro en sucursal (${ubicacionCompleta})`;

  const lineaNombre = nombreCliente.trim() ? `• Cliente: ${nombreCliente.trim()}\n` : '';

  const textoCotizacion =
    total !== null
      ? `Hola Connect Logística Global, solicito cotización:\n${lineaNombre}• Origen: ${paisOrigen.nombre}\n• Modalidad: ${modalidad === 'aereo' ? 'Aéreo' : 'Marítimo'}\n• Peso estimado: ${peso || '0'} lb\n• Destino: ${ubicacionCompleta}\n• Entrega: ${textoEntrega}\n• Estimado flete: $${total} USD${requiereAcordar ? ` ${etiquetaExtra}` : ''}`
      : `Hola Connect Logística Global, solicito tarifa personalizada para envío:\n${lineaNombre}• Origen: ${paisOrigen.nombre}\n• Modalidad: ${modalidad === 'aereo' ? 'Aéreo' : 'Marítimo'}\n• Peso estimado: ${peso || '0'} lb\n• Destino: ${ubicacionCompleta}\n• Entrega: ${textoEntrega}`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Calculator className="w-8 h-8 text-blue-800" />
              Cotizador de Envíos
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Completa tus datos, país de origen, modalidad y destino en Nicaragua.
            </p>
          </div>

          <div className="w-full sm:w-56">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-blue-700" />
              <span>País de origen</span>
            </label>
            <select
              value={paisOrigenId}
              onChange={(e) => setPaisOrigenId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-bold text-sm focus:outline-none focus:border-blue-700 cursor-pointer"
            >
              {PAISES_RECEPCION.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.bandera} {p.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Nombre y Peso estimado */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-800" />
              <span>Tu nombre</span>
            </label>
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => setNombreCliente(e.target.value)}
              placeholder="Ej. Carlos Peña"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Peso estimado (Libras exactas)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              placeholder="Ej. 1.5"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold"
            />
          </div>
        </div>

        {/* Modalidades Aéreo y Marítimo */}
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            {
              id: 'aereo',
              titulo: 'Aéreo',
              detalle:
                paisOrigen.tarifaAerea !== null
                  ? `$${paisOrigen.tarifaAerea.toFixed(2)} / lb`
                  : 'Cotizar tarifa',
            },
            {
              id: 'maritimo',
              titulo: 'Marítimo',
              detalle:
                paisOrigen.tarifaMaritima !== null
                  ? `$${paisOrigen.tarifaMaritima.toFixed(2)} / lb`
                  : 'Cotizar tarifa',
            },
          ].map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              onClick={() => setModalidad(opcion.id as 'aereo' | 'maritimo')}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                modalidad === opcion.id
                  ? 'border-blue-900 bg-blue-50 ring-2 ring-blue-900/15'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <p className="font-bold text-sm text-slate-900">{opcion.titulo}</p>
              <p className="text-xs text-blue-700 font-semibold mt-1">{opcion.detalle}</p>
            </button>
          ))}
        </div>

        {/* Selectores en cascada: Departamento -> Municipio -> Distrito */}
        <div className={`grid gap-4 ${mostrarDistrito ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Departamento
            </label>
            <select
              value={departamento}
              onChange={(e) => manejarCambioDepartamento(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold bg-white cursor-pointer"
            >
              {LISTA_DEPARTAMENTOS.map((depto) => (
                <option key={depto} value={depto}>
                  {depto}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Municipio
            </label>
            <select
              value={municipio}
              onChange={(e) => manejarCambioMunicipio(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold bg-white cursor-pointer"
            >
              {municipiosDisponibles.map((mun) => (
                <option key={mun} value={mun}>
                  {mun}
                </option>
              ))}
            </select>
          </div>

          {mostrarDistrito && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Distrito (Managua)
              </label>
              <select
                value={distrito}
                onChange={(e) => setDistrito(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold bg-blue-50/40 cursor-pointer"
              >
                {DISTRITOS_MANAGUA.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Casilla: Envío a su casa */}
        <label
          htmlFor="envio-casa"
          className={`flex items-start gap-3 p-4 rounded-xl border transition cursor-pointer select-none ${
            envioDomicilio
              ? 'border-blue-900 bg-blue-50/70'
              : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50'
          }`}
        >
          <input
            id="envio-casa"
            type="checkbox"
            checked={envioDomicilio}
            onChange={(e) => setEnvioDomicilio(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-900 focus:ring-blue-800 cursor-pointer"
          />
          <div className="text-sm">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <Home className="w-4 h-4 text-blue-800" />
              <span>Envío a su casa</span>
            </span>
            <p className="text-xs text-slate-600 mt-0.5">
              Marca esta casilla si deseas entrega a domicilio. Se sumará un costo adicional a acordar con el proveedor según tu ubicación.
            </p>
          </div>
        </label>

        {/* Tarjeta de resultado */}
        <div className="bg-blue-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
              {total !== null ? 'Tarifa Estimada' : `Tarifa desde ${paisOrigen.nombre}`}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <p className="text-3xl sm:text-4xl font-extrabold">
                {total !== null ? `$${total} USD` : 'Cotización directa'}
              </p>
              {requiereAcordar && (
                <span className="text-xs sm:text-sm font-bold bg-sky-400/20 text-sky-200 border border-sky-300/30 px-2.5 py-1 rounded-lg">
                  {etiquetaExtra}
                </span>
              )}
            </div>
            <p className="text-xs text-blue-200 mt-1.5">
              *Cálculo exacto por libra sin redondeo, sujeto a verificación de peso en bodega.
            </p>
          </div>

          <a
            href={crearEnlaceWhatsApp(textoCotizacion)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-5 py-3.5 rounded-xl shadow-md transition whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Enviar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}