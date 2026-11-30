// src/app/rastreo/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Package,
  UserCheck,
  RefreshCw,
  PlusCircle,
  Trash2,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { NOMBRE_AGENCIA } from '@/config/agencia';

interface TrackingItem {
  id: string;
  codigo_guia: string;
  descripcion: string;
  transportista: string;
  estado: string;
  created_at: string;
}

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

export default function RastreoPage() {
  const { usuario } = useAuth();
  const [misTrackings, setMisTrackings] = useState<TrackingItem[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);

  const [codigoGuia, setCodigoGuia] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [transportista, setTransportista] = useState('Amazon / Tienda');
  const [guardando, setGuardando] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const cargarMisTrackings = useCallback(async () => {
    if (!usuario?.id) return;
    setCargandoLista(true);
    const { data, error } = await supabase
      .from('trackings')
      .select('id, codigo_guia, descripcion, transportista, estado, created_at')
      .eq('user_id', usuario.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error cargando trackings:', error.message);
    }
    if (data) setMisTrackings(data);
    setCargandoLista(false);
  }, [usuario?.id]);

  useEffect(() => {
    if (usuario?.id) {
      cargarMisTrackings();
    } else {
      setMisTrackings([]);
    }
  }, [usuario?.id, cargarMisTrackings]);

  const manejarAgregarTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario?.id || !codigoGuia.trim() || !descripcion.trim()) return;

    setGuardando(true);
    const { error } = await supabase.from('trackings').insert({
      user_id: usuario.id,
      codigo_guia: codigoGuia.trim().toUpperCase(),
      descripcion: descripcion.trim(),
      transportista,
      estado: 'Registrado por cliente',
    });

    if (error) {
      alert(`Error al guardar: ${error.message}`);
    } else {
      setCodigoGuia('');
      setDescripcion('');
      await cargarMisTrackings();
    }
    setGuardando(false);
  };

  const eliminarTracking = async (id: string) => {
    const { error } = await supabase.from('trackings').delete().eq('id', id);
    if (error) {
      alert(`Error al eliminar: ${error.message}`);
    } else {
      await cargarMisTrackings();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Search className="w-8 h-8 text-blue-700" />
              Rastreo de Paquetes
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Ingresa tu número de guía para consultar el estado de tu envío en {NOMBRE_AGENCIA}.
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

        <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-white">
          <div className="w-full h-[400px] overflow-hidden relative bg-white">
            <iframe
              key={iframeKey}
              src={TRACKING_ENGINE_URL}
              title={`Buscador de Guías ${NOMBRE_AGENCIA}`}
              scrolling="yes"
              className="w-full h-[535px] -mt-[62px] border-0 bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {usuario ? (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-blue-700" />
                  <span>Registrar Código de Tracking a mi Nombre</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Deposita el número de seguimiento de tu compra para asociarlo a tu cuenta ({usuario.nombre}).
                </p>
              </div>

              {usuario.rol === 'admin' && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-amber-200 transition"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Ver todos los usuarios (Admin)</span>
                </Link>
              )}
            </div>

            <form onSubmit={manejarAgregarTracking} className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  required
                  value={codigoGuia}
                  onChange={(e) => setCodigoGuia(e.target.value)}
                  placeholder="Número de tracking (Ej. 1Z999...)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="sm:col-span-4">
                <input
                  type="text"
                  required
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Contenido (Ej. Zapatos Amazon)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="sm:col-span-2">
                <select
                  value={transportista}
                  onChange={(e) => setTransportista(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white focus:outline-none focus:border-blue-700"
                >
                  <option value="Amazon / Tienda">Amazon</option>
                  <option value="USPS">USPS</option>
                  <option value="UPS">UPS</option>
                  <option value="FedEx">FedEx</option>
                  <option value="DHL / China">DHL / China</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={guardando}
                  className="w-full h-full bg-[#071d54] hover:bg-blue-900 disabled:opacity-60 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer"
                >
                  {guardando ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-900">
              <Package className="w-6 h-6 text-blue-700" />
              Mis Códigos de Tracking Registrados ({misTrackings.length})
            </h2>

            {cargandoLista ? (
              <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                Cargando tus paquetes...
              </p>
            ) : misTrackings.length === 0 ? (
              <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                Aún no has registrado códigos de tracking en tu cuenta. Usa el formulario de arriba para guardar el primero.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {misTrackings.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="font-extrabold text-[#071d54] text-sm break-all">
                          {pkg.codigo_guia}
                        </span>
                        <span className="text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                          {pkg.estado}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        {pkg.descripcion}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Transportista: {pkg.transportista} •{' '}
                        {new Date(pkg.created_at).toLocaleDateString('es-NI')}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => eliminarTracking(pkg.id)}
                        className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-[#071d54] shrink-0" />
            <p className="text-sm text-blue-950">
              Crea tu cuenta o inicia sesión en {NOMBRE_AGENCIA} para depositar y ver tus códigos de tracking guardados a tu nombre.
            </p>
          </div>
          <Link
            href="/login"
            className="bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl whitespace-nowrap"
          >
            Crear cuenta / Iniciar sesión
          </Link>
        </div>
      )}
    </div>
  );
}