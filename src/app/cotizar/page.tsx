// src/app/cotizar/page.tsx
'use client';

import { useState } from 'react';
import { Calculator, MessageCircle, Globe } from 'lucide-react';
import { PAISES_RECEPCION, crearEnlaceWhatsApp } from '@/config/agencia';

export default function CotizarPage() {
  const [paisOrigenId, setPaisOrigenId] = useState<string>(PAISES_RECEPCION[0].id);
  const [modalidad, setModalidad] = useState<'aereo' | 'maritimo' | 'nacional'>('aereo');
  const [peso, setPeso] = useState('3');
  const [destino, setDestino] = useState('Managua');

  const paisOrigen =
    PAISES_RECEPCION.find((p) => p.id === paisOrigenId) || PAISES_RECEPCION[0];

  const calcularTarifa = () => {
    const libras = Math.max(1, parseFloat(peso) || 1);
    if (modalidad === 'nacional') {
      return destino === 'Managua'
        ? (libras <= 5 ? 3.5 : 3.5 + (libras - 5) * 0.5).toFixed(2)
        : (libras <= 5 ? 6.0 : 6.0 + (libras - 5) * 0.75).toFixed(2);
    }

    if (modalidad === 'aereo') {
      return paisOrigen.tarifaAerea ? (libras * paisOrigen.tarifaAerea).toFixed(2) : null;
    }

    return paisOrigen.tarifaMaritima ? (libras * paisOrigen.tarifaMaritima).toFixed(2) : null;
  };

  const total = calcularTarifa();

  const textoCotizacion =
    total !== null
      ? `Hola Connect Logística Global, solicito cotización:\n• Origen: ${paisOrigen.nombre}\n• Modalidad: ${modalidad.toUpperCase()}\n• Peso estimado: ${peso} lb\n• Destino: ${destino}\n• Estimado web: $${total} USD`
      : `Hola Connect Logística Global, solicito tarifa personalizada para envío:\n• Origen: ${paisOrigen.nombre}\n• Modalidad: ${modalidad.toUpperCase()}\n• Peso estimado: ${peso} lb\n• Destino: ${destino}`;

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
              Selecciona el país de origen, modalidad y peso estimado de tu paquete.
            </p>
          </div>

          {modalidad !== 'nacional' && (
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
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {[
            {
              id: 'aereo',
              titulo: 'Aéreo',
              detalle: paisOrigen.tarifaAerea ? `$${paisOrigen.tarifaAerea.toFixed(2)} / lb` : 'Cotizar tarifa',
            },
            {
              id: 'maritimo',
              titulo: 'Marítimo',
              detalle: paisOrigen.tarifaMaritima ? `$${paisOrigen.tarifaMaritima.toFixed(2)} / lb` : 'Cotizar tarifa',
            },
            {
              id: 'nacional',
              titulo: 'Envío Nacional',
              detalle: 'Desde $3.50',
            },
          ].map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              onClick={() => setModalidad(opcion.id as 'aereo' | 'maritimo' | 'nacional')}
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

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Peso estimado (Libras)
            </label>
            <input
              type="number"
              min="1"
              step="0.5"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Destino de entrega
            </label>
            <select
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-700 text-slate-900 font-semibold bg-white"
            >
              <option value="Managua">Managua (Casco Urbano)</option>
              <option value="León / Chinandega">León / Chinandega</option>
              <option value="Masaya / Granada">Masaya / Granada</option>
              <option value="Estelí / Matagalpa">Estelí / Matagalpa</option>
              <option value="Otros Departamentos">Otros Departamentos</option>
            </select>
          </div>
        </div>

        <div className="bg-blue-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
              {total !== null ? 'Tarifa Estimada' : `Tarifa desde ${paisOrigen.nombre}`}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold mt-1">
              {total !== null ? `$${total} USD` : 'Cotización directa'}
            </p>
            <p className="text-xs text-blue-200 mt-1">
              *Sujeto a verificación de peso y volumen en bodega.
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
