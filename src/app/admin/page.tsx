// src/app/admin/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Shield, Search, Package } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface TrackingAdmin {
  id: string;
  codigo_guia: string;
  descripcion: string;
  transportista: string;
  estado: string;
  created_at: string;
  perfiles: {
    nombre: string;
    email: string;
  } | null;
}

export default function AdminTrackingsPage() {
  const { usuario, cargando } = useAuth();
  const [lista, setLista] = useState<TrackingAdmin[]>([]);
  const [filtro, setFiltro] = useState('');

  const cargarTodos = useCallback(async () => {
    const { data } = await supabase
      .from('trackings')
      .select('id, codigo_guia, descripcion, transportista, estado, created_at, perfiles(nombre, email)')
      .order('created_at', { ascending: false });

    if (data) setLista(data as unknown as TrackingAdmin[]);
  }, []);

  useEffect(() => {
    if (usuario?.rol === 'admin') {
      cargarTodos();
    }
  }, [usuario?.rol, cargarTodos]);

  const cambiarEstado = async (id: string, nuevoEstado: string) => {
    await supabase.from('trackings').update({ estado: nuevoEstado }).eq('id', id);
    await cargarTodos();
  };

  if (cargando) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-slate-500">
        Verificando acceso...
      </div>
    );
  }

  if (!usuario || usuario.rol !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <Shield className="w-10 h-10 text-red-600 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">Acceso Restringido</h1>
        <p className="text-sm text-slate-600">
          Esta sección es exclusiva para administradores de Connect Global Logistic.
        </p>
      </div>
    );
  }

  const filtrados = lista.filter(
    (item) =>
      item.codigo_guia.toLowerCase().includes(filtro.toLowerCase()) ||
      (item.perfiles?.nombre || '').toLowerCase().includes(filtro.toLowerCase()) ||
      (item.perfiles?.email || '').toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Package className="w-7 h-7 text-blue-700" />
            <span>Panel de Trackings por Cliente</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Total de códigos registrados en la plataforma: {lista.length}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar cliente o tracking..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <th className="p-4">Cliente</th>
              <th className="p-4">Código Tracking</th>
              <th className="p-4">Descripción</th>
              <th className="p-4">Fecha</th>
              <th className="p-4">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtrados.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70">
                <td className="p-4">
                  <p className="font-bold text-slate-900">{row.perfiles?.nombre || 'Cliente'}</p>
                  <p className="text-xs text-slate-500">{row.perfiles?.email}</p>
                </td>
                <td className="p-4 font-extrabold text-[#071d54]">{row.codigo_guia}</td>
                <td className="p-4">
                  <p className="text-slate-800">{row.descripcion}</p>
                  <span className="text-xs text-slate-400">{row.transportista}</span>
                </td>
                <td className="p-4 text-xs text-slate-500">
                  {new Date(row.created_at).toLocaleDateString('es-NI')}
                </td>
                <td className="p-4">
                  <select
                    value={row.estado}
                    onChange={(e) => cambiarEstado(row.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white text-slate-800"
                  >
                    <option value="Registrado por cliente">Registrado por cliente</option>
                    <option value="Recibido en Miami">Recibido en Miami</option>
                    <option value="En tránsito a Nicaragua">En tránsito a Nicaragua</option>
                    <option value="Disponible en Managua">Disponible en Managua</option>
                    <option value="Entregado">Entregado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}