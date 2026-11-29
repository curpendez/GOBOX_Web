'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Package, UserCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Paquete {
  codigo: string;
  descripcion: string;
  estado: string;
  ubicacion: string;
  actualizacion: string;
}

export default function RastreoPage() {
  const { usuario } = useAuth();
  const [guiaBusqueda, setGuiaBusqueda] = useState('');
  const [resultadoRastreo, setResultadoRastreo] = useState<Paquete | null>(null);
  const [errorRastreo, setErrorRastreo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [misPaquetes, setMisPaquetes] = useState<Paquete[]>([]);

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

  const handleRastrear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guiaBusqueda.trim()) return;

    setCargando(true);
    setErrorRastreo('');
    setResultadoRastreo(null);

    try {
      const res = await fetch(`/api/rastrear?guia=${encodeURIComponent(guiaBusqueda)}`);
      const data = await res.json();
      if (res.ok) {
        setResultadoRastreo(data);
      } else {
        setErrorRastreo(data.error);
      }
    } catch {
      setErrorRastreo('Error de conexión con el servidor de rastreo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2 mb-2">
          <Search className="w-8 h-8 text-orange-500" />
          Rastreo de Paquetes GOBOX
        </h1>
        <p className="text-slate-600 text-sm mb-6">
          Ingresa tu código de guía (ej. <code className="bg-slate-100 px-1.5 py-0.5 rounded">PKG-101</code> o{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded">PKG-205</code>) para consultar el estado en tiempo real.
        </p>

        <form onSubmit={handleRastrear} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={guiaBusqueda}
            onChange={(e) => setGuiaBusqueda(e.target.value)}
            placeholder="Escribe el número de guía..."
            className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-blue-800"
          />
          <button
            type="submit"
            disabled={cargando}
            className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-6 py-3 rounded-xl transition cursor-pointer"
          >
            {cargando ? 'Consultando...' : 'Consultar Guía'}
          </button>
        </form>

        {errorRastreo && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl">
            {errorRastreo}
          </div>
        )}

        {resultadoRastreo && (
          <div className="mt-6 bg-slate-50 p-5 rounded-2xl border border-blue-200">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-3">
              <span className="font-bold text-blue-900 text-lg">{resultadoRastreo.codigo}</span>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                {resultadoRastreo.estado}
              </span>
            </div>
            <p className="text-sm text-slate-700">
              <strong>Contenido:</strong> {resultadoRastreo.descripcion}
            </p>
            <p className="text-sm text-slate-700">
              <strong>Ubicación actual:</strong> {resultadoRastreo.ubicacion}
            </p>
            <p className="text-xs text-slate-500 mt-2">Última actualización: {resultadoRastreo.actualizacion}</p>
          </div>
        )}
      </div>

      {usuario ? (
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-900">
            <Package className="w-6 h-6 text-orange-500" />
            Paquetes Vinculados a {usuario.email} ({misPaquetes.length})
          </h2>
          {misPaquetes.length === 0 ? (
            <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
              No hay paquetes asignados a este usuario actualmente.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {misPaquetes.map((pkg) => (
                <div key={pkg.codigo} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-blue-900">{pkg.codigo}</span>
                    <span className="text-xs font-semibold bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full">
                      {pkg.estado}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800">{pkg.descripcion}</p>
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
              ¿Tienes cuenta en GOBOX? Inicia sesión para ver todos tus paquetes sin escribir tus códigos.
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
//hola