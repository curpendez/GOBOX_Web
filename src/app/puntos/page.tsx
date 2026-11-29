// src/app/puntos/page.tsx
'use client';

import { useState } from 'react';
import { MapPin, Plane, Ship, Copy, Check, Globe, MessageCircle } from 'lucide-react';
import { PAISES_RECEPCION, WHATSAPP_DISPLAY, crearEnlaceWhatsApp } from '@/config/agencia';

export default function PuntosPage() {
  const [paisSeleccionadoId, setPaisSeleccionadoId] = useState<string>(PAISES_RECEPCION[0].id);
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);

  const paisActual =
    PAISES_RECEPCION.find((p) => p.id === paisSeleccionadoId) || PAISES_RECEPCION[0];

  const copiarDireccion = (texto: string, idx: number) => {
    navigator.clipboard.writeText(texto);
    setCopiadoIdx(idx);
    setTimeout(() => setCopiadoIdx(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <MapPin className="w-8 h-8 text-blue-800" />
            Puntos de Recepción
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Selecciona el país de origen para ver nuestras direcciones de recepción aérea y marítima.
          </p>
        </div>

        {/* Lista desplegable de países (Estados Unidos, China y extensible) */}
        <div className="w-full sm:w-72">
          <label
            htmlFor="selector-pais"
            className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-blue-700" />
            <span>País de recepción</span>
          </label>
          <select
            id="selector-pais"
            value={paisSeleccionadoId}
            onChange={(e) => setPaisSeleccionadoId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-bold text-sm shadow-sm focus:outline-none focus:border-blue-700 cursor-pointer"
          >
            {PAISES_RECEPCION.map((pais) => (
              <option key={pais.id} value={pais.id}>
                {pais.bandera} {pais.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tarjetas de direcciones (Aéreo y Marítimo) */}
      <div className="grid md:grid-cols-2 gap-6">
        {paisActual.direcciones.map((item, idx) => {
          const direccionCompleta = `${item.direccion}, ${item.ciudadEstadoZip}`;
          const esAereo = item.modalidad === 'Aéreo';

          return (
            <div
              key={`${paisActual.id}-${item.modalidad}`}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wide ${
                      esAereo
                        ? 'bg-blue-900 text-white'
                        : 'bg-sky-100 text-blue-950 border border-sky-200'
                    }`}
                  >
                    {esAereo ? <Plane className="w-4 h-4" /> : <Ship className="w-4 h-4" />}
                    <span>{item.modalidad}</span>
                  </span>

                  <span className="text-xs font-semibold text-slate-400">
                    {paisActual.bandera} {paisActual.nombre}
                  </span>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-1">
                  <p className="font-extrabold text-slate-900 text-base">
                    {item.direccion}
                  </p>
                  <p className="font-semibold text-blue-800 text-sm">
                    {item.ciudadEstadoZip}
                  </p>
                </div>

                <p className="text-xs text-slate-600">{item.detalle}</p>
              </div>

              <div className="pt-2 flex items-center gap-2">
                {paisActual.id === 'us' ? (
                  <button
                    type="button"
                    onClick={() => copiarDireccion(direccionCompleta, idx)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer"
                  >
                    {copiadoIdx === idx ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">¡Dirección copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar dirección ({item.modalidad})</span>
                      </>
                    )}
                  </button>
                ) : (
                  <a
                    href={crearEnlaceWhatsApp(
                      `Hola Connect Logística Global, solicito la dirección de bodega en ${paisActual.nombre} para envío ${item.modalidad}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Solicitar dirección por WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Entrega en Nicaragua */}
      <div className="bg-blue-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-lg">Recepción y Entrega en Nicaragua</h2>
          <p className="text-xs text-blue-200 mt-1">
            Retiro en sucursal Managua o entrega a domicilio en todo el país • Atención: {WHATSAPP_DISPLAY}
          </p>
        </div>
        <a
          href={crearEnlaceWhatsApp(
            'Hola Connect Logística Global, necesito información sobre los puntos de recepción y entrega.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-3 rounded-xl whitespace-nowrap transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Escribir al {WHATSAPP_DISPLAY}</span>
        </a>
      </div>
    </div>
  );
}
