'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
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
  ChevronDown,
  ChevronUp,
  Filter,
  RotateCcw,
  Calendar,
  ShoppingBag,
  Clock,
  User,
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

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroPlataforma, setFiltroPlataforma] = useState('Todas');
  const [filtroModalidad, setFiltroModalidad] = useState('Todas');
  const [filtroOrigen, setFiltroOrigen] = useState('Todos');
  const [filtroFecha, setFiltroFecha] = useState('');

  // Fila expandida para ver información adicional
  const [pedidoExpandidoId, setPedidoExpandidoId] = useState<string | null>(null);

  // Modal de rastreo automático
  const [guiaRastreando, setGuiaRastreando] = useState<string | null>(null);
  const autoFormRef = useRef<HTMLFormElement>(null);

  const cargarPedidos = useCallback(async () => {
    if (!usuario?.id) return;
    setCargandoLista(true);
    const { data, error } = await supabase
      .from('trackings')
      .select(
        'id, codigo_guia, descripcion, transportista, pais_origen, tipo_envio, registrado_por, estado, created_at'
      )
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

  // Envía el formulario POST automáticamente al iframe en cuanto se abre el modal
  useEffect(() => {
    if (guiaRastreando && autoFormRef.current) {
      autoFormRef.current.submit();
    }
  }, [guiaRastreando]);

  const eliminarPedido = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const { error } = await supabase.from('trackings').delete().eq('id', id);
    if (!error) {
      if (pedidoExpandidoId === id) setPedidoExpandidoId(null);
      await cargarPedidos();
    }
  };

  const abrirRastreoAutomatico = (e: React.MouseEvent, guia: string) => {
    e.stopPropagation();
    setGuiaRastreando(guia);
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroPlataforma('Todas');
    setFiltroModalidad('Todas');
    setFiltroOrigen('Todos');
    setFiltroFecha('');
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

  // Obtener plataformas únicas dinámicamente de los pedidos del usuario
  const plataformasDisponibles = Array.from(
    new Set(pedidos.map((p) => p.transportista).filter(Boolean))
  ).sort();

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroPlataforma !== 'Todas' ||
    filtroModalidad !== 'Todas' ||
    filtroOrigen !== 'Todos' ||
    filtroFecha !== '';

  const pedidosFiltrados = pedidos.filter((p) => {
    const termino = busqueda.trim().toLowerCase();
    const coincideTexto =
      !termino ||
      p.codigo_guia.toLowerCase().includes(termino) ||
      p.descripcion.toLowerCase().includes(termino) ||
      p.transportista.toLowerCase().includes(termino);

    const coincidePlataforma =
      filtroPlataforma === 'Todas' || p.transportista === filtroPlataforma;

    const coincideModalidad =
      filtroModalidad === 'Todas' || p.tipo_envio === filtroModalidad;

    const origenReal = p.pais_origen || 'Estados Unidos';
    const coincideOrigen =
      filtroOrigen === 'Todos' || origenReal === filtroOrigen;

    const fechaRegistroISO = new Date(p.created_at).toLocaleDateString('en-CA'); // YYYY-MM-DD
    const coincideFecha = !filtroFecha || fechaRegistroISO === filtroFecha;

    return (
      coincideTexto &&
      coincidePlataforma &&
      coincideModalidad &&
      coincideOrigen &&
      coincideFecha
    );
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Cabecera */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-600">
            Registro de Paquetes
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#071d54] mt-1 flex items-center gap-2.5">
            <Package className="w-7 h-7 text-[#071d54]" />
            Mis Pedidos ({pedidosFiltrados.length})
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Casillero{' '}
            <span className="font-mono font-bold text-[#071d54]">
              {usuario.codigo_cliente}
            </span>{' '}
            • Haz clic en cualquier pedido para ver su ficha completa
          </p>
        </div>

        <Link
          href="/registrar-pedidos"
          className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-5 py-3 rounded-xl transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar paquete</span>
        </Link>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#071d54]">
            <Filter className="w-3.5 h-3.5 text-red-600" />
            <span>Filtrar pedidos</span>
          </div>

          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Buscador por texto */}
          <div className="relative lg:col-span-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Tracking o contenido..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#071d54]"
            />
          </div>

          {/* Filtro Plataforma */}
          <select
            value={filtroPlataforma}
            onChange={(e) => setFiltroPlataforma(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todas">Plataforma: Todas</option>
            {plataformasDisponibles.map((plat) => (
              <option key={plat} value={plat}>
                {plat}
              </option>
            ))}
          </select>

          {/* Filtro Modalidad */}
          <select
            value={filtroModalidad}
            onChange={(e) => setFiltroModalidad(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todas">Vía: Todas</option>
            <option value="Aéreo">Aéreo</option>
            <option value="Marítimo">Marítimo</option>
          </select>

          {/* Filtro Origen */}
          <select
            value={filtroOrigen}
            onChange={(e) => setFiltroOrigen(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todos">Origen: Todos</option>
            <option value="Estados Unidos">Estados Unidos</option>
            <option value="China">China</option>
          </select>

          {/* Filtro Fecha */}
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
            title="Filtrar por fecha de registro"
          />
        </div>
      </div>

      {/* Formato Lista */}
      {cargandoLista ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
          Cargando tus paquetes...
        </div>
      ) : pedidosFiltrados.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="font-serif text-xl font-bold text-[#071d54]">
            {hayFiltrosActivos
              ? 'No hay pedidos que coincidan con los filtros seleccionados'
              : 'No hay paquetes registrados todavía'}
          </p>
          <p className="text-xs text-slate-500">
            {hayFiltrosActivos
              ? 'Prueba ajustando o limpiando los filtros superiores.'
              : 'Registra tu primer tracking desde Estados Unidos o China para darle seguimiento.'}
          </p>
          {hayFiltrosActivos ? (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-block bg-[#071d54] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Ver todos mis pedidos
            </button>
          ) : (
            <Link
              href="/registrar-pedidos"
              className="inline-block bg-[#071d54] text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              Ir a Registrar paquete
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-200">
          {/* Encabezado de Lista (Escritorio) */}
          <div className="hidden md:grid md:grid-cols-12 gap-3 px-5 py-3 bg-[#071d54] text-white text-[10px] font-bold uppercase tracking-[0.15em]">
            <div className="col-span-4">Tracking / Contenido</div>
            <div className="col-span-2">Plataforma</div>
            <div className="col-span-2">Origen / Vía</div>
            <div className="col-span-2">Estado</div>
            <div className="col-span-2 text-right">Acciones</div>
          </div>

          {pedidosFiltrados.map((pkg) => {
            const abierto = pedidoExpandidoId === pkg.id;
            const origenTexto = pkg.pais_origen || 'Estados Unidos';

            return (
              <div key={pkg.id} className="transition-colors">
                {/* Fila Principal (Clic para desplegar detalles) */}
                <div
                  onClick={() =>
                    setPedidoExpandidoId(abierto ? null : pkg.id)
                  }
                  className={`px-5 py-4 cursor-pointer flex flex-col md:grid md:grid-cols-12 md:items-center gap-3 transition-colors ${
                    abierto ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  {/* Columna 1: Tracking y descripción */}
                  <div className="md:col-span-4 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#071d54] truncate">
                        {pkg.codigo_guia}
                      </span>
                      {abierto ? (
                        <ChevronUp className="w-4 h-4 text-red-600 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {pkg.descripcion}
                    </p>
                  </div>

                  {/* Columna 2: Plataforma y Fecha */}
                  <div className="md:col-span-2">
                    <p className="text-xs font-bold text-slate-900">
                      {pkg.transportista}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {new Date(pkg.created_at).toLocaleDateString('es-NI')}
                    </p>
                  </div>

                  {/* Columna 3: Origen y Vía */}
                  <div className="md:col-span-2 flex flex-wrap md:flex-col gap-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#071d54]">
                      <Globe className="w-3 h-3 text-red-600 shrink-0" />
                      {origenTexto}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      {pkg.tipo_envio === 'Marítimo' ? (
                        <Ship className="w-3 h-3 text-[#071d54] shrink-0" />
                      ) : (
                        <Plane className="w-3 h-3 text-[#071d54] shrink-0" />
                      )}
                      {pkg.tipo_envio}
                    </span>
                  </div>

                  {/* Columna 4: Estado */}
                  <div className="md:col-span-2">
                    <span
                      className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        pkg.estado === 'Entregado'
                          ? 'bg-[#071d54] text-white'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {pkg.estado}
                    </span>
                  </div>

                  {/* Columna 5: Botones Rastrear y Eliminar */}
                  <div className="md:col-span-2 flex items-center md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <button
                      type="button"
                      onClick={(e) => abrirRastreoAutomatico(e, pkg.codigo_guia)}
                      className="inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Rastrear</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => eliminarPedido(e, pkg.id)}
                      title="Eliminar pedido"
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Panel Desplegable con Información Adicional */}
                {abierto && (
                  <div className="px-5 py-4 bg-slate-50/90 border-t border-slate-200 text-xs space-y-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#071d54]">
                      Detalle completo del pedido
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <ShoppingBag className="w-3 h-3 text-red-600" />
                          Plataforma / Tienda
                        </p>
                        <p className="font-bold text-[#071d54] mt-1">
                          {pkg.transportista}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <Globe className="w-3 h-3 text-red-600" />
                          Origen y Modalidad
                        </p>
                        <p className="font-bold text-[#071d54] mt-1">
                          {origenTexto} • {pkg.tipo_envio}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-red-600" />
                          Fecha y Hora de Registro
                        </p>
                        <p className="font-mono font-bold text-[#071d54] mt-1">
                          {new Date(pkg.created_at).toLocaleString('es-NI', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <User className="w-3 h-3 text-red-600" />
                          Registrado por
                        </p>
                        <p className="font-bold text-[#071d54] mt-1">
                          {pkg.registrado_por}
                        </p>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                          Descripción declarada
                        </span>
                        <span className="text-slate-800 font-medium">
                          {pkg.descripcion}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => abrirRastreoAutomatico(e, pkg.codigo_guia)}
                        className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-[#071d54] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Consultar estado en vivo</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Rastreo 100% Automático (envía el código directo al motor sin pegar) */}
      {guiaRastreando && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#071d54] border-b-2 border-red-600 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200">
                  Rastreo Automático en Tiempo Real
                </p>
                <p className="font-mono text-sm font-bold tracking-wider">
                  Guía: {guiaRastreando}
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

            {/* Formulario oculto que envía automáticamente el tracking al iframe */}
            <form
              ref={autoFormRef}
              action={TRACKING_ENGINE_URL}
              method="POST"
              target="iframeRastreoAuto"
              className="hidden"
            >
              <input type="hidden" name="track" value={guiaRastreando} />
              <input type="hidden" name="tracking" value={guiaRastreando} />
              <input type="hidden" name="guia" value={guiaRastreando} />
            </form>

            <div className="w-full h-[420px] overflow-hidden bg-white">
              <iframe
                name="iframeRastreoAuto"
                src={`${TRACKING_ENGINE_URL}?track=${encodeURIComponent(
                  guiaRastreando
                )}`}
                title={`Rastreo ${guiaRastreando}`}
                className="w-full h-[480px] -mt-[62px] border-0 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
