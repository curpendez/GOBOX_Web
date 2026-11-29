// src/app/rastreo/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Package, UserCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Paquete {
  codigo: string;
  descripcion: string;
  estado: string;
  ubicacion: string;
  actualizacion: string;
}

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

export default function RastreoPage() {
  const { usuario } = useAuth();
  const [misPaquetes, setMisPaquetes] = useState<Paquete[]>([]);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    if (usuario?.email) {
      fetch(`/api/rastrear?email=${encodeURIComponent(usuario.email)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.paquetes) setMisPaquetes(data.paquetes);
        });
    } else {
      setMisPaquetes([]);
    }
  }, [usuario]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Search className="w-8 h-8 text-blue-800" />
              Rastreo de Paquetes
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Ingresa tu número de guía para consultar la ubicación y el estado actual de tu envío en Connect Logística Global.
            </p>
          </div>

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

        {/* Motor de búsqueda recortado arriba y abajo */}
        <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-white">
          <div className="w-full h-[400px] overflow-hidden relative bg-white">
            <iframe
              key={iframeKey}
              src={TRACKING_ENGINE_URL}
              title="Buscador de Guías Connect Logística Global"
              scrolling="yes"
              className="w-full h-[535px] -mt-[62px] border-0 bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Sección opcional de paquetes vinculados si inició sesión */}
      {usuario ? (
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-900">
            <Package className="w-6 h-6 text-blue-800" />
            Paquetes Vinculados a {usuario.email} ({misPaquetes.length})
          </h2>
          {misPaquetes.length === 0 ? (
            <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
              No hay paquetes asignados a este usuario actualmente.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {misPaquetes.map((pkg) => (
                <div
                  key={pkg.codigo}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-blue-900">{pkg.codigo}</span>
                    <span className="text-xs font-semibold bg-blue-50 text-blue-800 px-2.5 py-1 rounded-full">
                      {pkg.estado}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800">
                    {pkg.descripcion}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {pkg.ubicacion} • {pkg.actualizacion}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-blue-900 shrink-0" />
            <p className="text-sm text-blue-950">
              ¿Tienes cuenta en Connect Logística Global? Inicia sesión para guardar tus guías frecuentes.
            </p>
          </div>
          <Link
            href="/login"
            className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl whitespace-nowrap"
          >
            Ir a Inicio de Sesión
          </Link>
        </div>
      )}
    </div>
  );
}
//Hola