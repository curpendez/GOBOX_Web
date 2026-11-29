'use client';

import { useState } from 'react';
import { Calculator, MessageCircle } from 'lucide-react';

export default function CotizarPage() {
  const [modalidad, setModalidad] = useState<'aereo' | 'maritimo' | 'nacional'>('aereo');
  const [peso, setPeso] = useState('3');
  const [destino, setDestino] = useState('Managua');

  const calcularTarifa = () => {
    const libras = Math.max(1, parseFloat(peso) || 1);
    if (modalidad === 'aereo') return (libras * 7.5).toFixed(2);
    if (modalidad === 'maritimo') return (libras * 3.0).toFixed(2);
    return destino === 'Managua'
      ? (libras <= 5 ? 3.5 : 3.5 + (libras - 5) * 0.5).toFixed(2)
      : (libras <= 5 ? 6.0 : 6.0 + (libras - 5) * 0.75).toFixed(2);
  };

  const total = calcularTarifa();
  const mensajeWhatsApp = encodeURIComponent(
    `Hola Connect Logística Global, coticé en su web un envío (${modalidad.toUpperCase()}) de ${peso} lb con destino a ${destino}. Estimado: $${total} USD.`
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Calculator className="w-8 h-8 text-blue-800" />
            Cotizador de Envíos
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Calcula el costo estimado de tu envío internacional o nacional con Connect Logística Global.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { id: 'aereo', titulo: 'Aéreo Internacional', detalle: '$7.50 / lb' },
            { id: 'maritimo', titulo: 'Marítimo Internacional', detalle: '$3.00 / lb' },
            { id: 'nacional', titulo: 'Envío Nacional', detalle: 'Desde $3.50' },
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
              Tarifa Estimada
            </p>
            <p className="text-4xl font-extrabold mt-1">${total} USD</p>
            <p className="text-xs text-blue-200 mt-1">
              *Monto referencial sujeto a verificación de peso real en bodega.
            </p>
          </div>

          <a
            href={`https://wa.me/50589078405?text=${mensajeWhatsApp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-5 py-3.5 rounded-xl shadow-md transition whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Confirmar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
