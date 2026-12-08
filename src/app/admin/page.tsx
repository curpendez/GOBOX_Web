// src/app/admin/page.tsx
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
  transportista: string;
  tipo_envio: string;
  registrado_por: string;
  estado: string;
  created_at: string;
}

const ESTADOS_DISPONIBLES = [
  'Pre-alertado',
  'Recibido en Miami',
  'En tránsito a Managua',
  'En bodega Managua',
  'Entregado',
];

export default function AdminBaseDatosPage() {
  const { usuario, cargando } = useAuth();
  const [pestanaActiva, setPestanaActiva] = useState<'pedidos' | 'clientes'>('pedidos');
  const [perfiles, setPerfiles] = useState<PerfilRow[]>([]);
  const [trackings, setTrackings] = useState<TrackingAdminRow[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [filtro, setFiltro] = useState('');

  const cargarBaseDeDatos = useCallback(async () => {
    setCargandoDatos(true);
    const [resPerfiles, resTrackings] = await Promise.all([
      supabase.from('perfiles').select('*').order('nombre', { ascending: true }),
      supabase.from('trackings').select('*').order('created_at', { ascending: false }),
    ]);

    if (resPerfiles.data) setPerfiles(resPerfiles.data);
    if (resTrackings.data) setTrackings(resTrackings.data);
    setCargandoDatos(false);
  }, []);

  useEffect(() => {
    if (usuario?.rol === 'admin') {
      cargarBaseDeDatos();
    }
  }, [usuario?.rol, cargarBaseDeDatos]);

  const cambiarEstadoPedido = async (trackingId: string, nuevoEstado: string) => {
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

  if (cargando) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        Verificando permisos de administrador...
      </div>
    );
  }

  if (!usuario || usuario.rol !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-lg font-extrabold text-red-950">Acceso Restringido</h1>
          <p className="text-sm text-red-800">
            Esta sección de Base de Datos está disponible únicamente para administradores.
          </p>
          <Link
            href="/"
            className="inline-block bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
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
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      {/* Encabezado */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Database className="w-7 h-7 text-blue-700" />
            Base de Datos en Vivo
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Administra clientes, códigos únicos de casillero y actualiza el estado de todos los pedidos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/registrar-pedidos"
            className="inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar pedido a cliente</span>
          </Link>

          <button
            type="button"
            onClick={cargarBaseDeDatos}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${cargandoDatos ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Pestañas y Buscador */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPestanaActiva('pedidos')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              pestanaActiva === 'pedidos'
                ? 'bg-[#071d54] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Pedidos / Trackings ({trackings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setPestanaActiva('clientes')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              pestanaActiva === 'clientes'
                ? 'bg-[#071d54] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Clientes y Códigos ({perfiles.length})</span>
          </button>
        </div>

        <div className="relative sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar guía, cliente o código (ej. 482KLP)..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      {/* Contenido de Pestañas */}
      {pestanaActiva === 'pedidos' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 font-extrabold">Cliente / Código</th>
                <th className="py-3.5 px-4 font-extrabold">Tracking y Contenido</th>
                <th className="py-3.5 px-4 font-extrabold">Tienda / Vía</th>
                <th className="py-3.5 px-4 font-extrabold">Registrado por</th>
                <th className="py-3.5 px-4 font-extrabold">Estado Actual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {trackingsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No se encontraron pedidos con ese filtro.
                  </td>
                </tr>
              ) : (
                trackingsFiltrados.map((item) => {
                  const cliente = mapaPerfiles.get(item.user_id);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">
                          {cliente?.nombre || 'Usuario'}
                        </p>
                        <span className="inline-block mt-0.5 bg-slate-900 text-amber-300 font-black text-[10px] px-2 py-0.5 rounded tracking-wider">
                          {cliente?.codigo_cliente || '---'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-extrabold text-[#071d54]">{item.codigo_guia}</p>
                        <p className="text-slate-600">{item.descripcion}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800">{item.transportista}</p>
                        <span className="text-[11px] font-semibold text-blue-700">
                          {item.tipo_envio}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block bg-purple-50 text-purple-800 border border-purple-200 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                          {item.registrado_por}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={item.estado}
                          onChange={(e) => cambiarEstadoPedido(item.id, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none ${
                            item.estado === 'Entregado'
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                              : 'bg-blue-50 text-blue-900 border-blue-200'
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
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 font-extrabold">Código Único</th>
                <th className="py-3.5 px-4 font-extrabold">Nombre Completo</th>
                <th className="py-3.5 px-4 font-extrabold">Correo Electrónico</th>
                <th className="py-3.5 px-4 font-extrabold">Rol</th>
                <th className="py-3.5 px-4 font-extrabold">Pedidos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {perfilesFiltrados.map((p) => {
                const cantidadPedidos = trackings.filter((t) => t.user_id === p.id).length;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-900 text-amber-300 font-black text-xs px-2.5 py-1 rounded-lg tracking-widest">
                        {p.codigo_cliente}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{p.nombre}</td>
                    <td className="py-3.5 px-4 text-slate-600">{p.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                          p.rol === 'admin'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-700'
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