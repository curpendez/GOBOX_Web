'use client';

import { useState } from 'react';
import { Calculator, Send, PackageCheck } from 'lucide-react';

export default function CotizacionPage() {
  const [origen, setOrigen] = useState('Managua');
  const [destino, setDestino] = useState('Managua');
  const [peso, setPeso] = useState(2);
  const [tipoServicio, setTipoServicio] = useState<'estandar' | 'express'>('estandar');

  const tarifaBase = origen === destino ? 3.5 : 6.0;
  const costoPesoExtra = peso > 5 ? (peso - 5) * 0.75 : 0;
  const recargoExpress = tipoServicio === 'express' ? 2.5 : 0;
  const totalEstimado = (tarifaBase + costoPesoExtra + recargoExpress).toFixed(2);

  const mensajeWhatsapp = `Hola GOBOX, hice una cotización en la web:
• Origen: ${origen}
• Destino: ${destino}
• Peso aprox: ${peso} lb
• Servicio: ${tipoServicio === 'express' ? 'Express (Mismo día)' : 'Estándar'}
• Total estimado: $${totalEstimado} USD
Me gustaría agendar el envío.`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <Calculator className="w-8 h-8 text-orange-500" />
          Cotizador de Envíos GOBOX
        </h1>
        <p className="text-slate-600 mt-1">
          Calcula el costo estimado de tu paquete y solicita la recolección por WhatsApp.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Ciudad Origen</label>
              <select
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
              >
                <option value="Managua">Managua</option>
                <option value="Masaya">Masaya</option>
                <option value="Granada">Granada</option>
                <option value="León">León</option>
                <option value="Estelí">Estelí</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Ciudad Destino</label>
              <select
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
              >
                <option value="Managua">Managua</option>
                <option value="Masaya">Masaya</option>
                <option value="Granada">Granada</option>
                <option value="León">León</option>
                <option value="Estelí">Estelí</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 uppercase mb-1.5">
              <span>Peso Estimado (Libras)</span>
              <span className="text-orange-600 text-sm">{peso} lb</span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              value={peso}
              onChange={(e) => setPeso(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>1 lb (Sobre/Pequeño)</span>
              <span>25 lb</span>
              <span>50 lb (Caja grande)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Modalidad de Entrega</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTipoServicio('estandar')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  tipoServicio === 'estandar'
                    ? 'border-orange-500 bg-orange-50 text-orange-950'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="font-bold text-sm">Estándar</p>
                <p className="text-xs text-slate-500">24 - 48 horas</p>
              </button>

              <button
                type="button"
                onClick={() => setTipoServicio('express')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  tipoServicio === 'express'
                    ? 'border-orange-500 bg-orange-50 text-orange-950'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="font-bold text-sm">Express</p>
                <p className="text-xs text-slate-500">Entrega prioritaria</p>
              </button>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-blue-950 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider mb-2">
              <PackageCheck className="w-4 h-4" />
              <span>Resumen Estimado</span>
            </div>
            <div className="my-4">
              <span className="text-4xl font-extrabold">${totalEstimado}</span>
              <span className="text-blue-200 text-sm ml-1">USD</span>
            </div>

            <ul className="space-y-2 text-xs text-blue-100 border-t border-blue-900 pt-4">
              <li className="flex justify-between">
                <span>Tarifa base ({origen} → {destino}):</span>
                <span>${tarifaBase.toFixed(2)}</span>
              </li>
              <li className="flex justify-between">
                <span>Peso adicional ({peso} lb):</span>
                <span>${costoPesoExtra.toFixed(2)}</span>
              </li>
              <li className="flex justify-between">
                <span>Prioridad ({tipoServicio}):</span>
                <span>${recargoExpress.toFixed(2)}</span>
              </li>
            </ul>
          </div>

          <a
            href={`https://wa.me/50589078405?text=${encodeURIComponent(mensajeWhatsapp)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl transition"
          >
            <Send className="w-4 h-4" />
            <span>Solicitar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
