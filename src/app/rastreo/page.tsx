// src/app/rastreo/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, RefreshCw, PlusCircle } from 'lucide-react';
import { NOMBRE_AGENCIA } from '@/config/agencia';

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

export default function RastreoPage() {
  const [iframeKey, setIframeKey] = useState(0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Search className="w-8 h-8 text-blue-700" />
              Rastreo de Paquetes
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Ingresa tu número de guía para consultar el estado en tiempo real en {NOMBRE_AGENCIA}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/registrar-pedidos"
              className="flex items-center gap-1.5 bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Registrar pedido</span>
            </Link>

            <button
              type="button"
              onClick={() => setIframeKey((prev) => prev + 1)}
              title="Limpiar búsqueda"
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Nueva búsqueda</span>
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-white">
          <div className="w-full h-[400px] overflow-hidden relative bg-white">
            <iframe
              key={iframeKey}
              src={TRACKING_ENGINE_URL}
              title={`Buscador de Guías ${NOMBRE_AGENCIA}`}
              scrolling="yes"
              className="w-full h-[460px] -mt-[62px] border-0 bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}