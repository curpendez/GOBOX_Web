// src/app/registrar-pedidos/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  UserCheck,
  PlusCircle,
  Trash2,
  Shield,
  Plane,
  Ship,
  Hash,
  UserPlus,
  User,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { NOMBRE_AGENCIA } from '@/config/agencia';

interface TrackingItem {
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

interface ClienteMatch {
  id: string;
  nombre: string;
  email: string;
  codigo_cliente: string;
}

const PLATAFORMAS = [
  'Amazon',
  'AliExpress',
  'eBay',
  'Shein',
  'Temu',
  'Sephora',
  'Alibaba',
  'Nike',
  'Otras',
];

export default function RegistrarPedidosPage() {
  const { usuario, cargando } = useAuth();
  const [misPedidos, setMisPedidos] = useState<TrackingItem[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);

  // Campos del formulario
  const [codigoGuia, setCodigoGuia] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [plataforma, setPlataforma] = useState('Amazon');
  const [otraPlataforma, setOtraPlataforma] = useState('');
  const [tipoEnvio, setTipoEnvio] = useState<'Aéreo' | 'Marítimo'>('Aéreo');
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  // Estados exclusivos para Administrador
  const [modoRegistroAdmin, setModoRegistroAdmin] = useState<'propio' | 'cliente'>('propio');
  const [busquedaCodigo, setBusquedaCodigo] = useState('');
  const [clientesCoincidentes, setClientesCoincidentes] = useState<ClienteMatch[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<ClienteMatch | null>(null);
  const [buscandoClientes, setBuscandoClientes] = useState(false);

  const cargarMisPedidos = useCallback(async () => {
    if (!usuario?.id) return;
    setCargandoLista(true);
    const { data, error } = await supabase
      .from('trackings')
      .select('id, user_id, codigo_guia, descripcion, transportista, tipo_envio, registrado_por, estado, created_at')
      .eq('user_id', usuario.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error cargando pedidos:', error.message);
    }
    if (data) setMisPedidos(data);
    setCargandoLista(false);
  }, [usuario?.id]);

  useEffect(() => {
    if (usuario?.id) {
      cargarMisPedidos();
    } else {
      setMisPedidos([]);
    }
  }, [usuario?.id, cargarMisPedidos]);

  // Búsqueda en tiempo real de clientes por código único de 6 dígitos (solo admin)
  useEffect(() => {
    if (usuario?.rol !== 'admin' || modoRegistroAdmin !== 'cliente') {
      setClientesCoincidentes([]);
      return;
    }

    const termino = busquedaCodigo.trim().toUpperCase();
    if (!termino) {
      setClientesCoincidentes([]);
      return;
    }

    const timer = setTimeout(async () => {
      setBuscandoClientes(true);
      const { data, error } = await supabase
        .from('perfiles')
        .select('id, nombre, email, codigo_cliente')
        .ilike('codigo_cliente', `%${termino}%`)
        .limit(8);

      if (!error && data) {
        setClientesCoincidentes(data);
      }
      setBuscandoClientes(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [busquedaCodigo, usuario?.rol, modoRegistroAdmin]);

  const manejarGuardarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario?.id || !codigoGuia.trim() || !descripcion.trim()) return;

    const plataformaFinal =
      plataforma === 'Otras' ? otraPlataforma.trim() : plataforma;

    if (plataforma === 'Otras' && !plataformaFinal) {
      alert('Por favor escribe el nombre de la página o tienda.');
      return;
    }

    const esAdminParaCliente =
      usuario.rol === 'admin' && modoRegistroAdmin === 'cliente';

    if (esAdminParaCliente && !clienteSeleccionado) {
      alert('Selecciona un cliente válido de la lista desplegable usando su código de 6 dígitos.');
      return;
    }

    const userIdDestino = esAdminParaCliente
      ? clienteSeleccionado!.id
      : usuario.id;

    const registradoPorValor = esAdminParaCliente ? 'Administrador' : 'Cliente';

    setGuardando(true);
    setMensajeExito('');

    const { error } = await supabase.from('trackings').insert({
      user_id: userIdDestino,
      codigo_guia: codigoGuia.trim().toUpperCase(),
      descripcion: descripcion.trim(),
      transportista: plataformaFinal,
      tipo_envio: tipoEnvio,
      registrado_por: registradoPorValor,
      estado: 'Pre-alertado',
    });

    if (error) {
      alert(`Error al registrar pedido: ${error.message}`);
    } else {
      setCodigoGuia('');
      setDescripcion('');
      setOtraPlataforma('');
      if (esAdminParaCliente) {
        setMensajeExito(
          `Pedido registrado correctamente a nombre de ${clienteSeleccionado!.nombre} (${clienteSeleccionado!.codigo_cliente}).`
        );
        setClienteSeleccionado(null);
        setBusquedaCodigo('');
        setClientesCoincidentes([]);
      } else {
        setMensajeExito('Pedido registrado correctamente en tu cuenta.');
        await cargarMisPedidos();
      }
    }
    setGuardando(false);
  };

  const eliminarPedido = async (id: string) => {
    const { error } = await supabase.from('trackings').delete().eq('id', id);
    if (error) {
      alert(`Error al eliminar: ${error.message}`);
    } else {
      await cargarMisPedidos();
    }
  };

  if (cargando) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        Cargando información de tu cuenta...
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCheck className="w-7 h-7 text-[#071d54] shrink-0" />
            <div>
              <h1 className="font-extrabold text-blue-950 text-base">
                Inicia sesión para registrar tus pedidos
              </h1>
              <p className="text-sm text-blue-900 mt-0.5">
                Obtén tu código único de 6 dígitos en {NOMBRE_AGENCIA} y registra tus compras aéreas o marítimas.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl whitespace-nowrap"
          >
            Crear cuenta / Iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Cabecera con Código Único de Cliente */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-7 h-7 text-blue-700" />
            Registrar Pedidos
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Hola, <span className="font-bold text-slate-900">{usuario.nombre}</span>. Registra tus compras para darles seguimiento en bodega.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm">
            <Hash className="w-4 h-4 text-amber-400" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Tu Código de Casillero
              </p>
              <p className="text-base font-black tracking-widest text-amber-300">
                {usuario.codigo_cliente}
              </p>
            </div>
          </div>

          {usuario.rol === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold px-3.5 py-2.5 rounded-xl hover:bg-amber-200 transition"
            >
              <Database className="w-4 h-4" />
              <span>Base de Datos (Admin)</span>
            </Link>
          )}
        </div>
      </div>

      {/* Formulario de Registro */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {/* Selector exclusivo para Administrador */}
        {usuario.rol === 'admin' && (
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-4">
            <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm">
              <Shield className="w-4 h-4 text-amber-700" />
              <span>Modo Administrador: ¿Para quién es este pedido?</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setModoRegistroAdmin('propio');
                  setClienteSeleccionado(null);
                  setBusquedaCodigo('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  modoRegistroAdmin === 'propio'
                    ? 'bg-[#071d54] text-white border-[#071d54]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Registrar como pedido propio</span>
              </button>

              <button
                type="button"
                onClick={() => setModoRegistroAdmin('cliente')}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  modoRegistroAdmin === 'cliente'
                    ? 'bg-[#071d54] text-white border-[#071d54]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Registrar a nombre de un cliente</span>
              </button>
            </div>

            {modoRegistroAdmin === 'cliente' && (
              <div className="relative space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-700">
                  Buscar cliente por código único (6 dígitos: 3 números y 3 letras, ej. 482KLP)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={busquedaCodigo}
                  onChange={(e) => {
                    setBusquedaCodigo(e.target.value.toUpperCase());
                    setClienteSeleccionado(null);
                  }}
                  placeholder="Escribe el código de 6 dígitos..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold tracking-widest uppercase focus:outline-none focus:border-blue-700"
                />

                {buscandoClientes && (
                  <p className="text-xs text-slate-500">Buscando coincidencias...</p>
                )}

                {clientesCoincidentes.length > 0 && !clienteSeleccionado && (
                  <div className="border border-slate-200 rounded-xl bg-white shadow-lg divide-y divide-slate-100 max-h-52 overflow-y-auto">
                    {clientesCoincidentes.map((cli) => (
                      <button
                        key={cli.id}
                        type="button"
                        onClick={() => {
                          setClienteSeleccionado(cli);
                          setBusquedaCodigo(cli.codigo_cliente);
                          setClientesCoincidentes([]);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-blue-50 transition flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">{cli.nombre}</p>
                          <p className="text-xs text-slate-500">{cli.email}</p>
                        </div>
                        <span className="bg-slate-900 text-amber-300 text-xs font-black px-2.5 py-1 rounded-lg tracking-wider">
                          {cli.codigo_cliente}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {clienteSeleccionado && (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs text-emerald-950">
                    <span className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Cliente seleccionado: {clienteSeleccionado.nombre} ({clienteSeleccionado.codigo_cliente})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setClienteSeleccionado(null);
                        setBusquedaCodigo('');
                      }}
                      className="text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Cambiar
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {mensajeExito && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{mensajeExito}</span>
          </div>
        )}

        <form onSubmit={manejarGuardarPedido} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Número de Tracking *
              </label>
              <input
                type="text"
                required
                value={codigoGuia}
                onChange={(e) => setCodigoGuia(e.target.value)}
                placeholder="Ej. 1Z999AA10123456784"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Contenido del paquete *
              </label>
              <input
                type="text"
                required
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej. Zapatos deportivos y ropa"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Plataforma / Tienda *
              </label>
              <select
                value={plataforma}
                onChange={(e) => setPlataforma(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-blue-700"
              >
                {PLATAFORMAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Modalidad de Envío *
              </label>
              <select
                value={tipoEnvio}
                onChange={(e) => setTipoEnvio(e.target.value as 'Aéreo' | 'Marítimo')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-blue-700"
              >
                <option value="Aéreo">Aéreo</option>
                <option value="Marítimo">Marítimo</option>
              </select>
            </div>
          </div>

          {/* Campo condicional si elige "Otras" */}
          {plataforma === 'Otras' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Escribe el nombre de la página o tienda *
              </label>
              <input
                type="text"
                required
                value={otraPlataforma}
                onChange={(e) => setOtraPlataforma(e.target.value)}
                placeholder="Ej. Walmart, BestBuy, Fashion Nova..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-blue-400 bg-blue-50/30 text-sm font-semibold focus:outline-none focus:border-blue-700"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={guardando}
            className="w-full sm:w-auto bg-[#071d54] hover:bg-blue-900 disabled:opacity-60 text-white font-bold text-sm py-3 px-6 rounded-xl transition cursor-pointer"
          >
            {guardando ? 'Registrando pedido...' : 'Guardar Pedido'}
          </button>
        </form>
      </div>

      {/* Listado de Pedidos Propios con doble insignia */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Package className="w-6 h-6 text-blue-700" />
          Mis Pedidos Registrados ({misPedidos.length})
        </h2>

        {cargandoLista ? (
          <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
            Cargando tus pedidos...
          </p>
        ) : misPedidos.length === 0 ? (
          <p className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
            Aún no tienes pedidos registrados en tu cuenta.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {misPedidos.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-[#071d54] text-sm break-all">
                      {pkg.codigo_guia}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full">
                      {pkg.tipo_envio === 'Marítimo' ? (
                        <Ship className="w-3 h-3 text-blue-700" />
                      ) : (
                        <Plane className="w-3 h-3 text-blue-700" />
                      )}
                      {pkg.tipo_envio}
                    </span>
                  </div>

                  {/* Pestañas / Insignias separadas: Registrado por + Estado */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-0.5 rounded-full">
                      Registrado por: {pkg.registrado_por}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        pkg.estado === 'Entregado'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      Estado: {pkg.estado}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 pt-1">
                    {pkg.descripcion}
                  </p>
                  <p className="text-xs text-slate-500">
                    Tienda: {pkg.transportista} •{' '}
                    {new Date(pkg.created_at).toLocaleDateString('es-NI')}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => eliminarPedido(pkg.id)}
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
  );
}