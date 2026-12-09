'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Database,
  Users,
  Package,
  Search,
  RefreshCw,
  ShieldAlert,
  PlusCircle,
  Radar,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface PerfilRow {
  id: string;
  nombre: string;
  email: string;
  rol: 'cliente' | 'admin';
  codigo_cliente: string;
  created_at?: string;
}

interface TrackingAdminRow {
  id: string;
  user_id: string;
  codigo_guia: string;
  descripcion: string;
  libras?: number | null;
  transportista: string;
  pais_origen?: string;
  tipo_envio: string;
  registrado_por: string;
  estado: 'No entregado' | 'Entregado' | 'Recibido';
  created_at: string;
}

const ESTADOS_DISPONIBLES: Array<'No entregado' | 'Entregado' | 'Recibido'> = [
  'No entregado',
  'Entregado',
  'Recibido',
];

export default function AdminBaseDatosPage() {
  const { usuario, cargando } = useAuth();
  const [pestanaActiva, setPestanaActiva] = useState<'pedidos' | 'clientes'>('pedidos');
  const [perfiles, setPerfiles] = useState<PerfilRow[]>([]);
  const [trackings, setTrackings] = useState<TrackingAdminRow[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [escaneandoTodos, setEscaneandoTodos] = useState(false);
  const [filtro, setFiltro] = useState('');

  const cargarBaseDeDatos = useCallback(async () => {
    setCargandoDatos(true);
    const [resPerfiles, resTrackings] = await Promise.all([
      supabase.from('perfiles').select('*').order('nombre', { ascending: true }),
      supabase.from('trackings').select('*').order('created_at', { ascending: false }),
    ]);

    if (resPerfiles.data) setPerfiles(resPerfiles.data);
    if (resTrackings.data) {
      setTrackings(
        resTrackings.data.map((t) => ({
          ...t,
          libras: t.libras !== null && t.libras !== undefined ? Number(t.libras) : null,
          estado:
            t.estado === 'Entregado' || t.estado === 'Recibido'
              ? t.estado
              : 'No entregado',
        }))
      );
    }
    setCargandoDatos(false);
  }, []);

  useEffect(() => {
    if (usuario?.rol === 'admin') {
      cargarBaseDeDatos();
    }
  }, [usuario?.rol, cargarBaseDeDatos]);

  const escanearTrackingsAdmin = async () => {
    const pendientes = trackings.filter((t) => t.estado === 'No entregado');
    if (pendientes.length === 0) {
      alert('No hay paquetes en estado "No entregado" pendientes de escaneo.');
      return;
    }

    setEscaneandoTodos(true);
    try {
      const res = await fetch('/api/rastrear-estado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guias: pendientes.map((p) => p.codigo_guia) }),
      });

      if (res.ok) {
        const data = await res.json();
        const resultados: Record<string, 'Entregado' | 'No entregado'> =
          data.resultados || {};

        const idsEntregados = pendientes
          .filter((p) => resultados[p.codigo_guia.toUpperCase()] === 'Entregado')
          .map((p) => p.id);

        if (idsEntregados.length > 0) {
          await supabase
            .from('trackings')
            .update({ estado: 'Entregado' })
            .in('id', idsEntregados);

          setTrackings((prev) =>
            prev.map((item) =>
              idsEntregados.includes(item.id)
                ? { ...item, estado: 'Entregado' }
                : item
            )
          );
          alert(`Se actualizaron ${idsEntregados.length} paquete(s) a "Entregado".`);
        } else {
          alert('Escaneo completado: ningún paquete nuevo figura como entregado aún.');
        }
      }
    } finally {
      setEscaneandoTodos(false);
    }
  };

  const cambiarEstadoPedido = async (
    trackingId: string,
    nuevoEstado: 'No entregado' | 'Entregado' | 'Recibido'
  ) => {
    const { error } = await supabase
      .from('trackings')
      .update({ estado: nuevoEstado })
      .eq('id', trackingId);

    if (error) {
      alert(`Error al actualizar estado: ${error.message}`);
    } else {
      setTrackings((prev) =>
        prev.map((item) =>
          item.id === trackingId ? { ...item, estado: nuevoEstado } : item
        )
      );
    }
  };

  const actualizarLibrasPedido = async (trackingId: string, valorStr: string) => {
    const num =
      valorStr.trim() !== '' && !Number.isNaN(Number(valorStr))
        ? Number(parseFloat(valorStr).toFixed(2))
        : null;

    const { error } = await supabase
      .from('trackings')
      .update({ libras: num })
      .eq('id', trackingId);

    if (!error) {
      setTrackings((prev) =>
        prev.map((item) =>
          item.id === trackingId ? { ...item, libras: num } : item
        )
      );
    }
  };

  if (cargando) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#071d54]/60">
        Verificando credenciales...
      </div>
    );
  }

  if (!usuario || usuario.rol !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-6 py-16">
        <div className="bg-white border-t-4 border-red-600 border-x border-b border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <ShieldAlert className="w-9 h-9 text-red-600 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-[#071d54]">
            Acceso Restringido
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Esta sección está reservada exclusivamente para la administración.
          </p>
          <Link
            href="/"
            className="inline-block bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold uppercase tracking-[0.15em] px-6 py-3 rounded-xl transition"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const mapaPerfiles = new Map(perfiles.map((p) => [p.id, p]));
  const termino = filtro.trim().toLowerCase();

  const trackingsFiltrados = trackings.filter((t) => {
    const dueño = mapaPerfiles.get(t.user_id);
    return (
      t.codigo_guia.toLowerCase().includes(termino) ||
      t.descripcion.toLowerCase().includes(termino) ||
      t.transportista.toLowerCase().includes(termino) ||
      t.estado.toLowerCase().includes(termino) ||
      (dueño?.nombre || '').toLowerCase().includes(termino) ||
      (dueño?.codigo_cliente || '').toLowerCase().includes(termino)
    );
  });

  const perfilesFiltrados = perfiles.filter(
    (p) =>
      p.nombre.toLowerCase().includes(termino) ||
      p.email.toLowerCase().includes(termino) ||
      (p.codigo_cliente || '').toLowerCase().includes(termino)
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 mb-1">
            Panel Administrativo
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#071d54] flex items-center gap-2.5">
            <Database className="w-7 h-7 text-[#071d54]" />
            Base de Datos
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={escanearTrackingsAdmin}
            disabled={escaneandoTodos}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-[#071d54] disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            <Radar className={`w-4 h-4 ${escaneandoTodos ? 'animate-spin' : ''}`} />
            <span>{escaneandoTodos ? 'Escaneando...' : 'Escanear entregas'}</span>
          </button>

          <Link
            href="/registrar-pedidos"
            className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-red-400" />
            <span>Registrar paquete</span>
          </Link>

          <button
            type="button"
            onClick={cargarBaseDeDatos}
            className="inline-flex items-center gap-2 border border-slate-300 bg-white text-[#071d54] text-xs font-bold px-4 py-2.5 rounded-xl hover:border-[#071d54] transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${cargandoDatos ? 'animate-spin text-red-600' : ''}`} />
            <span>Sincronizar</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPestanaActiva('pedidos')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              pestanaActiva === 'pedidos'
                ? 'bg-[#071d54] text-white shadow-sm'
                : 'bg-slate-100 text-[#071d54] hover:bg-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Pedidos ({trackings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setPestanaActiva('clientes')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              pestanaActiva === 'clientes'
                ? 'bg-[#071d54] text-white shadow-sm'
                : 'bg-slate-100 text-[#071d54] hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Clientes ({perfiles.length})</span>
          </button>
        </div>

        <div className="relative sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Filtrar guía, estado, cliente o código..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#071d54]"
          />
        </div>
      </div>

      {pestanaActiva === 'pedidos' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#071d54] text-white text-[11px] uppercase tracking-[0.14em]">
                <th className="py-3.5 px-4 font-bold">Cliente / Código</th>
                <th className="py-3.5 px-4 font-bold">Guía y Descripción</th>
                <th className="py-3.5 px-4 font-bold">Plataforma / Origen</th>
                <th className="py-3.5 px-4 font-bold">Libras (lb)</th>
                <th className="py-3.5 px-4 font-bold">Registrado por</th>
                <th className="py-3.5 px-4 font-bold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {trackingsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Sin registros coincidentes.
                  </td>
                </tr>
              ) : (
                trackingsFiltrados.map((item) => {
                  const cliente = mapaPerfiles.get(item.user_id);
                  return (
                    <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#071d54]">
                          {cliente?.nombre || 'Usuario'}
                        </p>
                        <span className="font-mono inline-block mt-1 bg-[#071d54] text-white font-bold text-[10px] px-2.5 py-0.5 rounded tracking-[0.18em]">
                          {cliente?.codigo_cliente || '---'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-mono font-extrabold text-[#071d54] tracking-wide">
                          {item.codigo_guia}
                        </p>
                        <p className="text-slate-600 mt-0.5">{item.descripcion}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{item.transportista}</p>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                          {item.pais_origen || 'Estados Unidos'} • {item.tipo_envio}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          defaultValue={item.libras ?? ''}
                          onBlur={(e) => actualizarLibrasPedido(item.id, e.target.value)}
                          placeholder="0.00"
                          className="font-mono w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#071d54] focus:outline-none focus:border-[#071d54]"
                          title="Editar libras y salir del campo para guardar"
                        />
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            item.registrado_por === 'Administrador'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-blue-50 text-[#071d54] border-blue-200'
                          }`}
                        >
                          {item.registrado_por}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={item.estado}
                          onChange={(e) =>
                            cambiarEstadoPedido(
                              item.id,
                              e.target.value as 'No entregado' | 'Entregado' | 'Recibido'
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none ${
                            item.estado === 'Recibido'
                              ? 'bg-[#071d54] text-white border-[#071d54]'
                              : item.estado === 'Entregado'
                              ? 'bg-blue-50 text-[#071d54] border-[#071d54]/40'
                              : 'bg-red-50 text-red-800 border-red-300'
                          }`}
                        >
                          {ESTADOS_DISPONIBLES.map((est) => (
                            <option key={est} value={est}>
                              {est}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#071d54] text-white text-[11px] uppercase tracking-[0.14em]">
                <th className="py-3.5 px-4 font-bold">Código</th>
                <th className="py-3.5 px-4 font-bold">Nombre</th>
                <th className="py-3.5 px-4 font-bold">Correo</th>
                <th className="py-3.5 px-4 font-bold">Rol</th>
                <th className="py-3.5 px-4 font-bold">Pedidos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {perfilesFiltrados.map((p) => {
                const cantidadPedidos = trackings.filter((t) => t.user_id === p.id).length;
                return (
                  <tr key={p.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono bg-[#071d54] text-white font-bold text-xs px-2.5 py-1 rounded-lg tracking-[0.18em]">
                        {p.codigo_cliente}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#071d54]">{p.nombre}</td>
                    <td className="py-3.5 px-4 text-slate-600">{p.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] uppercase ${
                          p.rol === 'admin'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-blue-50 text-[#071d54] border border-blue-200'
                        }`}
                      >
                        {p.rol}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#071d54]">
                      {cantidadPedidos}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
