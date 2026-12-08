'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  Search,
  Trash2,
  PlusCircle,
  Plane,
  Ship,
  Globe,
  X,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface PedidoItem {
  id: string;
  codigo_guia: string;
  descripcion: string;
  transportista: string;
  pais_origen: string;
  tipo_envio: string;
  registrado_por: string;
  estado: string;
  created_at: string;
}

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

export default function MisPedidosPage() {
  const { usuario, cargando } = useAuth();
  const [pedidos, setPedidos] = useState<PedidoItem[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [guiaRastreando, setGuiaRastreando] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  const cargarPedidos = useCallback(async () => {
    if (!usuario?.id) return;
    setCargandoLista(true);
    const { data, error } = await supabase
      .from('trackings')
      .select('id, codigo_guia, descripcion, transportista, pais_origen, tipo_envio, registrado_por, estado, created_at')
      .eq('user_id', usuario.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPedidos(data);
    }
    setCargandoLista(false);
  }, [usuario?.id]);

  useEffect(() => {
    if (usuario?.id) {
      cargarPedidos();
    }
  }, [usuario?.id, cargarPedidos]);

  const eliminarPedido = async (id: string) => {
    const { error } = await supabase.from('trackings').delete().eq('id', id);
    if (!error) {
      await cargarPedidos();
    }
  };

  const abrirRastreoIntegrado = (guia: string) => {
    setGuiaRastreando(guia);
    setCopiado(false);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(guia).then(() => setCopiado(true)).catch(() => {});
    }
  };

  if (cargando) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 text-center text-xs font-bold uppercase tracking-widest text-[#071d54]/60">
        Cargando historial de pedidos...
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-14">
        <div className="bg-white border-t-4 border-red-600 border-x border-b border-slate-200 p-8 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <UserCheck className="w-8 h-8 text-[#071d54] shrink-0" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#071d54]">
                Inicia sesión para ver tus pedidos
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Consulta todos tus paquetes registrados desde Estados Unidos y China en un solo lugar.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-6 py-3.5 rounded-xl whitespace-nowrap transition-colors"
          >
            Ingresar
          </Link>
        </div>
      </div>
    );
  }

  const termino = busqueda.trim().toLowerCase();
  const pedidosFiltrados = pedidos.filter(
    (p) =>
      p.codigo_guia.toLowerCase().includes(termino) ||
      p.descripcion.toLowerCase().includes(termino) ||
      p.transportista.toLowerCase().includes(termino) ||
      (p.pais_origen || '').toLowerCase().includes(termino)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-600">
            Historial Personal
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#071d54] mt-1 flex items-center gap-2.5">
            <Package className="w-7 h-7 text-[#071d54]" />
            Mis Pedidos ({pedidos.length})
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Casillero <span className="font-mono font-bold text-[#071d54]">{usuario.codigo_cliente}</span> • {usuario.nombre}
          </p>
        </div>

        <Link
          href="/registrar-pedidos"
          className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-5 py-3 rounded-xl transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar nuevo paquete</span>
        </Link>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por número de tracking, contenido, plataforma o país (China / Estados Unidos)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#071d54]"
          />
        </div>
      </div>

      {cargandoLista ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
          Cargando tus paquetes...
        </div>
      ) : pedidosFiltrados.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="font-serif text-xl font-bold text-[#071d54]">
            No hay paquetes registrados todavía
          </p>
          <p className="text-xs text-slate-500">
            Registra tu primer tracking desde Estados Unidos o China para darle seguimiento.
          </p>
          <Link
            href="/registrar-pedidos"
            className="inline-block bg-[#071d54] text-white text-xs font-bold px-5 py-2.5 rounded-xl"
          >
            Ir a Registrar paquete
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {pedidosFiltrados.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 hover:border-[#071d54]/40 transition"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#071d54] text-sm break-all">
                    {pkg.codigo_guia}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-50 text-[#071d54] px-2.5 py-0.5 rounded-full">
                      <Globe className="w-3 h-3 text-red-600" />
                      {pkg.pais_origen || 'Estados Unidos'}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full">
                      {pkg.tipo_envio === 'Marítimo' ? (
                        <Ship className="w-3 h-3 text-[#071d54]" />
                      ) : (
                        <Plane className="w-3 h-3 text-[#071d54]" />
                      )}
                      {pkg.tipo_envio}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-bold bg-slate-100 text-[#071d54] px-2.5 py-0.5 rounded-full">
                    Registrado por: {pkg.registrado_por}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      pkg.estado === 'Entregado'
                        ? 'bg-[#071d54] text-white'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    Estado: {pkg.estado}
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900 pt-1">
                  {pkg.descripcion}
                </p>
                <p className="text-xs text-slate-500">
                  Plataforma: <span className="font-semibold text-slate-700">{pkg.transportista}</span> •{' '}
                  <span className="font-mono">{new Date(pkg.created_at).toLocaleDateString('es-NI')}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => abrirRastreoIntegrado(pkg.codigo_guia)}
                  className="inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Rastrear</span>
                </button>

                <button
                  type="button"
                  onClick={() => eliminarPedido(pkg.id)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {guiaRastreando && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#071d54] border-b-2 border-red-600 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200">
                  Rastreo sin salir de Mis Pedidos
                </p>
                <p className="font-mono text-sm font-bold tracking-wider">
                  {guiaRastreando}{' '}
                  {copiado && (
                    <span className="ml-2 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-sans">
                      Código copiado
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGuiaRastreando(null)}
                className="text-blue-200 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              El tracking <span className="font-mono font-bold text-[#071d54]">{guiaRastreando}</span> se copió automáticamente; pégalo abajo para ver el detalle:
            </div>

            <div className="w-full h-[380px] overflow-hidden bg-white">
              <iframe
                src={TRACKING_ENGINE_URL}
                title={`Rastreo ${guiaRastreando}`}
                className="w-full h-[440px] -mt-[62px] border-0 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
