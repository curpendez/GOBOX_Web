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
  ShoppingBag,
  Clock,
  User,
  RefreshCw,
  CheckCircle2,
  PackageCheck,
  Scale,
  Pencil,
  Save,
  Lock,
  DollarSign,
  Tag,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { calcularMontoTotal } from '@/config/tarifas';

export type EstadoPedido = 'No entregado' | 'Entregado' | 'Recibido';

interface PedidoItem {
  id: string;
  codigo_guia: string;
  descripcion: string;
  libras: number | null;
  transportista: string;
  pais_origen: string;
  tipo_envio: string;
  registrado_por: string;
  estado: EstadoPedido;
  descuento_activo: boolean;
  tarifa_personalizada: number | null;
  created_at: string;
}

const PLATAFORMAS = [
  'Amazon',
  'Shein',
  'Alibaba',
  'Temu',
  'Sephora',
  'AliExpress',
  'eBay',
  'Nike',
  'Apple',
  'Otras',
];

const TRACKING_ENGINE_URL = 'https://everest.cargotrack.net/m/track.asp';

export default function MisPedidosPage() {
  const { usuario, cargando } = useAuth();
  const esAdmin = usuario?.rol === 'admin';

  const [pedidos, setPedidos] = useState<PedidoItem[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [escaneandoEnVivo, setEscaneandoEnVivo] = useState(false);
  const [actualizandoRecibidoId, setActualizandoRecibidoId] = useState<string | null>(null);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroPlataforma, setFiltroPlataforma] = useState('Todas');
  const [filtroModalidad, setFiltroModalidad] = useState('Todas');
  const [filtroOrigen, setFiltroOrigen] = useState('Todos');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroFecha, setFiltroFecha] = useState('');

  // Fila expandida y modo edición manual
  const [pedidoExpandidoId, setPedidoExpandidoId] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [formEdicion, setFormEdicion] = useState<{
    codigo_guia: string;
    descripcion: string;
    libras: string;
    pais_origen: 'Estados Unidos' | 'China';
    tipo_envio: 'Aéreo' | 'Marítimo';
    plataforma: string;
    otraPlataforma: string;
    estado: EstadoPedido;
    descuento_activo: boolean;
    tarifa_personalizada: string;
  }>({
    codigo_guia: '',
    descripcion: '',
    libras: '',
    pais_origen: 'Estados Unidos',
    tipo_envio: 'Aéreo',
    plataforma: 'Amazon',
    otraPlataforma: '',
    estado: 'No entregado',
    descuento_activo: false,
    tarifa_personalizada: '',
  });

  // Modal de rastreo automático
  const [guiaRastreando, setGuiaRastreando] = useState<string | null>(null);
  const autoFormRef = useRef<HTMLFormElement>(null);

  const escanearEstadosEnTiempoReal = useCallback(
    async (listaPedidos: PedidoItem[]) => {
      const pendientes = listaPedidos.filter(
        (p) => p.estado !== 'Recibido' && p.estado !== 'Entregado'
      );

      if (pendientes.length === 0) return;

      setEscaneandoEnVivo(true);
      try {
        const res = await fetch('/api/rastrear-estado', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guias: pendientes.map((p) => p.codigo_guia),
          }),
        });

        if (!res.ok) return;
        const data = await res.json();
        const resultados: Record<string, 'Entregado' | 'No entregado'> =
          data.resultados || {};

        const idsAEntregado: string[] = [];
        for (const pkg of pendientes) {
          const nuevo = resultados[pkg.codigo_guia.toUpperCase()];
          if (nuevo === 'Entregado') {
            idsAEntregado.push(pkg.id);
          }
        }

        if (idsAEntregado.length > 0) {
          await supabase
            .from('trackings')
            .update({ estado: 'Entregado' })
            .in('id', idsAEntregado);

          setPedidos((prev) =>
            prev.map((item) =>
              idsAEntregado.includes(item.id)
                ? { ...item, estado: 'Entregado' }
                : item
            )
          );
        }
      } catch {
        // Silencioso
      } finally {
        setEscaneandoEnVivo(false);
      }
    },
    []
  );

  const cargarPedidos = useCallback(
    async (ejecutarEscaneo = true) => {
      if (!usuario?.id) return;
      setCargandoLista(true);
      const { data, error } = await supabase
        .from('trackings')
        .select(
          'id, codigo_guia, descripcion, libras, transportista, pais_origen, tipo_envio, registrado_por, estado, descuento_activo, tarifa_personalizada, created_at'
        )
        .eq('user_id', usuario.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const normalizados: PedidoItem[] = data.map((row) => ({
          ...row,
          libras:
            row.libras !== null && row.libras !== undefined
              ? Number(row.libras)
              : null,
          descuento_activo: Boolean(row.descuento_activo),
          tarifa_personalizada:
            row.tarifa_personalizada !== null &&
            row.tarifa_personalizada !== undefined
              ? Number(row.tarifa_personalizada)
              : null,
          estado:
            row.estado === 'Entregado' || row.estado === 'Recibido'
              ? row.estado
              : 'No entregado',
        }));
        setPedidos(normalizados);
        setCargandoLista(false);

        if (ejecutarEscaneo) {
          await escanearEstadosEnTiempoReal(normalizados);
        }
      } else {
        setCargandoLista(false);
      }
    },
    [usuario?.id, escanearEstadosEnTiempoReal]
  );

  useEffect(() => {
    if (usuario?.id) {
      cargarPedidos(true);
    }
  }, [usuario?.id, cargarPedidos]);

  useEffect(() => {
    if (guiaRastreando && autoFormRef.current) {
      autoFormRef.current.submit();
    }
  }, [guiaRastreando]);

  const iniciarEdicion = (e: React.MouseEvent, pkg: PedidoItem) => {
    e.stopPropagation();
    const esPlataformaPredefinida = PLATAFORMAS.includes(pkg.transportista);
    setPedidoExpandidoId(pkg.id);
    setEditandoId(pkg.id);
    setFormEdicion({
      codigo_guia: pkg.codigo_guia,
      descripcion: pkg.descripcion,
      libras: pkg.libras !== null ? String(pkg.libras) : '',
      pais_origen: pkg.pais_origen === 'China' ? 'China' : 'Estados Unidos',
      tipo_envio: pkg.tipo_envio === 'Marítimo' ? 'Marítimo' : 'Aéreo',
      plataforma: esPlataformaPredefinida ? pkg.transportista : 'Otras',
      otraPlataforma: esPlataformaPredefinida ? '' : pkg.transportista,
      estado: pkg.estado,
      descuento_activo: pkg.descuento_activo,
      tarifa_personalizada:
        pkg.tarifa_personalizada !== null ? String(pkg.tarifa_personalizada) : '',
    });
  };

  const guardarEdicionManual = async (
    e: React.FormEvent,
    pkgOriginal: PedidoItem
  ) => {
    e.preventDefault();
    const guiaLimpia = formEdicion.codigo_guia.trim().toUpperCase();
    const descLimpia = formEdicion.descripcion.trim();
    const plataformaFinal =
      formEdicion.plataforma === 'Otras'
        ? formEdicion.otraPlataforma.trim()
        : formEdicion.plataforma;

    if (!guiaLimpia || !descLimpia || !plataformaFinal) {
      alert('Completa el tracking, la descripción y la plataforma.');
      return;
    }

    let librasFinal: number | null = pkgOriginal.libras;
    let tipoEnvioFinal: string = pkgOriginal.tipo_envio;
    let descuentoActivoFinal = pkgOriginal.descuento_activo;
    let tarifaPersFinal: number | null = pkgOriginal.tarifa_personalizada;

    if (esAdmin) {
      librasFinal =
        formEdicion.libras.trim() !== '' &&
        !Number.isNaN(Number(formEdicion.libras))
          ? Number(parseFloat(formEdicion.libras).toFixed(2))
          : null;

      if (librasFinal !== null && librasFinal < 0) {
        alert('El peso en libras no puede ser negativo.');
        return;
      }
      tipoEnvioFinal = formEdicion.tipo_envio;
      descuentoActivoFinal = formEdicion.descuento_activo;

      if (descuentoActivoFinal) {
        if (
          formEdicion.tarifa_personalizada.trim() === '' ||
          Number.isNaN(Number(formEdicion.tarifa_personalizada)) ||
          Number(formEdicion.tarifa_personalizada) < 0
        ) {
          alert('Ingresa la tarifa por libra válida para aplicar el descuento.');
          return;
        }
        tarifaPersFinal = Number(
          parseFloat(formEdicion.tarifa_personalizada).toFixed(2)
        );
      } else {
        tarifaPersFinal = null;
      }
    }

    setGuardandoEdicion(true);
    const payloadActualizar: Record<string, unknown> = {
      codigo_guia: guiaLimpia,
      descripcion: descLimpia,
      pais_origen: formEdicion.pais_origen,
      transportista: plataformaFinal,
      estado: formEdicion.estado,
    };

    if (esAdmin) {
      payloadActualizar.libras = librasFinal;
      payloadActualizar.tipo_envio = tipoEnvioFinal;
      payloadActualizar.descuento_activo = descuentoActivoFinal;
      payloadActualizar.tarifa_personalizada = tarifaPersFinal;
    }

    const { error } = await supabase
      .from('trackings')
      .update(payloadActualizar)
      .eq('id', pkgOriginal.id);

    if (error) {
      alert(`Error al guardar cambios: ${error.message}`);
    } else {
      setPedidos((prev) =>
        prev.map((item) =>
          item.id === pkgOriginal.id
            ? {
                ...item,
                codigo_guia: guiaLimpia,
                descripcion: descLimpia,
                libras: librasFinal,
                pais_origen: formEdicion.pais_origen,
                tipo_envio: tipoEnvioFinal,
                transportista: plataformaFinal,
                estado: formEdicion.estado,
                descuento_activo: descuentoActivoFinal,
                tarifa_personalizada: tarifaPersFinal,
              }
            : item
        )
      );
      setEditandoId(null);
    }
    setGuardandoEdicion(false);
  };

  const marcarComoRecibido = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActualizandoRecibidoId(id);
    const { error } = await supabase
      .from('trackings')
      .update({ estado: 'Recibido' })
      .eq('id', id);

    if (!error) {
      setPedidos((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, estado: 'Recibido' } : item
        )
      );
    } else {
      alert(`No se pudo actualizar a Recibido: ${error.message}`);
    }
    setActualizandoRecibidoId(null);
  };

  const eliminarPedido = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const { error } = await supabase.from('trackings').delete().eq('id', id);
    if (!error) {
      if (pedidoExpandidoId === id) setPedidoExpandidoId(null);
      if (editandoId === id) setEditandoId(null);
      await cargarPedidos(false);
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
    setFiltroEstado('Todos');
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

  const plataformasDisponibles = Array.from(
    new Set(pedidos.map((p) => p.transportista).filter(Boolean))
  ).sort();

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroPlataforma !== 'Todas' ||
    filtroModalidad !== 'Todas' ||
    filtroOrigen !== 'Todos' ||
    filtroEstado !== 'Todos' ||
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

    const coincideEstado =
      filtroEstado === 'Todos' || p.estado === filtroEstado;

    const fechaRegistroISO = new Date(p.created_at).toLocaleDateString('en-CA');
    const coincideFecha = !filtroFecha || fechaRegistroISO === filtroFecha;

    return (
      coincideTexto &&
      coincidePlataforma &&
      coincideModalidad &&
      coincideOrigen &&
      coincideEstado &&
      coincideFecha
    );
  });

  const resumenTotales = pedidosFiltrados.reduce(
    (acc, p) => {
      const calc = calcularMontoTotal(p);
      return {
        libras: acc.libras + (p.libras ?? 0),
        monto: acc.monto + (calc.total ?? 0),
      };
    },
    { libras: 0, monto: 0 }
  );

  const renderInsigniaEstado = (estado: EstadoPedido) => {
    if (estado === 'Recibido') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#071d54] text-white">
          <PackageCheck className="w-3 h-3 text-red-400" />
          Recibido
        </span>
      );
    }
    if (estado === 'Entregado') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#071d54] border border-[#071d54]/30">
          <CheckCircle2 className="w-3 h-3 text-[#071d54]" />
          Entregado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
        No entregado
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Cabecera */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-600">
              Registro de Paquetes y Tarifas
            </p>
            {escaneandoEnVivo && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-[#071d54] px-2.5 py-0.5 rounded-full">
                <RefreshCw className="w-3 h-3 animate-spin text-red-600" />
                Escaneando trackings...
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#071d54] mt-1 flex items-center gap-2.5">
            <Package className="w-7 h-7 text-[#071d54]" />
            Mis Pedidos ({pedidosFiltrados.length})
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1.5">
            <span>
              Casillero:{' '}
              <span className="font-mono font-bold text-[#071d54]">
                {usuario.codigo_cliente}
              </span>
            </span>
            <span>
              Peso acumulado:{' '}
              <span className="font-mono font-bold text-[#071d54]">
                {resumenTotales.libras.toFixed(2)} lb
              </span>
            </span>
            <span>
              Total estimado:{' '}
              <span className="font-mono font-extrabold text-red-600">
                ${resumenTotales.monto.toFixed(2)} USD
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => escanearEstadosEnTiempoReal(pedidos)}
            disabled={escaneandoEnVivo}
            className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:border-[#071d54] text-[#071d54] text-xs font-bold px-4 py-3 rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${escaneandoEnVivo ? 'animate-spin text-red-600' : ''}`} />
            <span>Actualizar estados</span>
          </button>

          <Link
            href="/registrar-pedidos"
            className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-5 py-3 rounded-xl transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar paquete</span>
          </Link>
        </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Tracking o contenido..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#071d54]"
            />
          </div>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todos">Estado: Todos</option>
            <option value="No entregado">No entregado</option>
            <option value="Entregado">Entregado</option>
            <option value="Recibido">Recibido</option>
          </select>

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

          <select
            value={filtroModalidad}
            onChange={(e) => setFiltroModalidad(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todas">Vía: Todas</option>
            <option value="Aéreo">Aéreo</option>
            <option value="Marítimo">Marítimo</option>
          </select>

          <select
            value={filtroOrigen}
            onChange={(e) => setFiltroOrigen(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
          >
            <option value="Todos">Origen: Todos</option>
            <option value="Estados Unidos">Estados Unidos</option>
            <option value="China">China</option>
          </select>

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
          <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-5 py-3 bg-[#071d54] text-white text-[10px] font-bold uppercase tracking-[0.15em]">
            <div className="col-span-3">Tracking / Contenido</div>
            <div className="col-span-2">Plataforma / Origen</div>
            <div className="col-span-2">Peso / Tarifa</div>
            <div className="col-span-1">Total</div>
            <div className="col-span-2">Estado</div>
            <div className="col-span-2 text-right">Acciones</div>
          </div>

          {pedidosFiltrados.map((pkg) => {
            const abierto = pedidoExpandidoId === pkg.id;
            const enEdicion = editandoId === pkg.id;
            const origenTexto = pkg.pais_origen || 'Estados Unidos';
            const calculo = calcularMontoTotal(pkg);

            return (
              <div key={pkg.id} className="transition-colors">
                <div
                  onClick={() => {
                    if (enEdicion) return;
                    setPedidoExpandidoId(abierto ? null : pkg.id);
                  }}
                  className={`px-5 py-4 cursor-pointer flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3 transition-colors ${
                    abierto ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  {/* Tracking y descripción */}
                  <div className="lg:col-span-3 min-w-0">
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

                  {/* Plataforma, Origen y Vía */}
                  <div className="lg:col-span-2">
                    <p className="text-xs font-bold text-slate-900">
                      {pkg.transportista}
                    </p>
                    <p className="text-[11px] font-semibold text-[#071d54] flex items-center gap-1 mt-0.5">
                      <Globe className="w-3 h-3 text-red-600 shrink-0" />
                      <span>
                        {origenTexto === 'Estados Unidos' ? 'USA' : 'China'} •{' '}
                        {pkg.tipo_envio}
                      </span>
                    </p>
                  </div>

                  {/* Peso y Tarifa por libra */}
                  <div className="lg:col-span-2">
                    <p className="font-mono text-xs font-bold text-[#071d54]">
                      {pkg.libras !== null ? `${pkg.libras} lb` : 'Sin peso'}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="font-mono text-[11px] text-slate-500">
                        ${calculo.tarifaLb.toFixed(2)}/lb
                      </span>
                      {calculo.tieneDescuento && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded">
                          <Tag className="w-2.5 h-2.5" />
                          Desc.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Monto Total */}
                  <div className="lg:col-span-1">
                    {calculo.total !== null ? (
                      <span className="font-mono text-xs font-extrabold text-[#071d54]">
                        ${calculo.total.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-semibold">
                        Pendiente
                      </span>
                    )}
                  </div>

                  {/* Condición: Estado */}
                  <div className="lg:col-span-2">
                    {renderInsigniaEstado(pkg.estado)}
                  </div>

                  {/* Acciones */}
                  <div className="lg:col-span-2 flex flex-wrap items-center lg:justify-end gap-1.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {pkg.estado !== 'Recibido' && (
                      <button
                        type="button"
                        disabled={actualizandoRecibidoId === pkg.id}
                        onClick={(e) => marcarComoRecibido(e, pkg.id)}
                        className="inline-flex items-center gap-1 border border-[#071d54] bg-white hover:bg-[#071d54] text-[#071d54] hover:text-white text-[11px] font-bold px-2.5 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                        title="Confirmar que ya recibiste este paquete"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Recibido</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => abrirRastreoAutomatico(e, pkg.codigo_guia)}
                      className="inline-flex items-center gap-1 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Rastrear</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => iniciarEdicion(e, pkg)}
                      title="Editar pedido"
                      className="p-2 text-slate-500 hover:text-[#071d54] rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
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

                {/* Panel Desplegable */}
                {abierto && (
                  <div className="px-5 py-4 bg-slate-50/90 border-t border-slate-200 text-xs space-y-3">
                    {enEdicion ? (
                      <form
                        onSubmit={(e) => guardarEdicionManual(e, pkg)}
                        className="bg-white p-4 sm:p-5 rounded-2xl border border-[#071d54]/30 space-y-4 shadow-xs"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#071d54] flex items-center gap-1.5">
                            <Pencil className="w-3.5 h-3.5 text-red-600" />
                            <span>Editar datos y tarifa del pedido</span>
                          </p>
                          <button
                            type="button"
                            onClick={() => setEditandoId(null)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              Número de Tracking
                            </label>
                            <input
                              type="text"
                              required
                              value={formEdicion.codigo_guia}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  codigo_guia: e.target.value,
                                })
                              }
                              className="font-mono w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold uppercase focus:outline-none focus:border-[#071d54]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              Estado del Pedido
                            </label>
                            <select
                              value={formEdicion.estado}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  estado: e.target.value as EstadoPedido,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
                            >
                              <option value="No entregado">No entregado</option>
                              <option value="Entregado">Entregado</option>
                              <option value="Recibido">Recibido</option>
                            </select>
                          </div>

                          <div>
                            <label className="flex items-center justify-between text-[11px] font-bold text-[#071d54] mb-1">
                              <span>Libras (lb)</span>
                              {!esAdmin && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-red-600 font-semibold">
                                  <Lock className="w-2.5 h-2.5" />
                                  Solo Admin
                                </span>
                              )}
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              disabled={!esAdmin}
                              value={formEdicion.libras}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  libras: e.target.value,
                                })
                              }
                              placeholder={esAdmin ? 'Ej. 1.50' : 'Asignado por admin'}
                              className={`font-mono w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none ${
                                esAdmin
                                  ? 'border-slate-300 text-[#071d54] bg-white focus:border-[#071d54]'
                                  : 'border-slate-200 text-slate-400 bg-slate-100 cursor-not-allowed'
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              País de Origen
                            </label>
                            <select
                              value={formEdicion.pais_origen}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  pais_origen: e.target.value as
                                    | 'Estados Unidos'
                                    | 'China',
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
                            >
                              <option value="Estados Unidos">Estados Unidos</option>
                              <option value="China">China</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-bold text-[#071d54] mb-1">
                              <span>Modalidad</span>
                              {!esAdmin && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-red-600 font-semibold">
                                  <Lock className="w-2.5 h-2.5" />
                                  Solo Admin
                                </span>
                              )}
                            </label>
                            <select
                              disabled={!esAdmin}
                              value={formEdicion.tipo_envio}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  tipo_envio: e.target.value as 'Aéreo' | 'Marítimo',
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none ${
                                esAdmin
                                  ? 'border-slate-300 text-[#071d54] bg-white focus:border-[#071d54]'
                                  : 'border-slate-200 text-slate-400 bg-slate-100 cursor-not-allowed'
                              }`}
                            >
                              <option value="Aéreo">Aéreo</option>
                              <option value="Marítimo">Marítimo</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              Plataforma / Tienda
                            </label>
                            <select
                              value={formEdicion.plataforma}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  plataforma: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
                            >
                              {PLATAFORMAS.map((plat) => (
                                <option key={plat} value={plat}>
                                  {plat}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              Descripción
                            </label>
                            <input
                              type="text"
                              required
                              value={formEdicion.descripcion}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  descripcion: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#071d54]"
                            />
                          </div>
                        </div>

                        {formEdicion.plataforma === 'Otras' && (
                          <div>
                            <label className="block text-[11px] font-bold text-[#071d54] mb-1">
                              Nombre de la tienda
                            </label>
                            <input
                              type="text"
                              required
                              value={formEdicion.otraPlataforma}
                              onChange={(e) =>
                                setFormEdicion({
                                  ...formEdicion,
                                  otraPlataforma: e.target.value,
                                })
                              }
                              placeholder="Escribe el nombre de la tienda..."
                              className="w-full px-3 py-2 rounded-xl border border-red-300 bg-red-50/30 text-xs font-semibold focus:outline-none focus:border-red-600"
                            />
                          </div>
                        )}

                        {/* Casilla de Descuento Excepcional (Solo Admin) */}
                        {esAdmin && (
                          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-4">
                            <label className="inline-flex items-center gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formEdicion.descuento_activo}
                                onChange={(e) =>
                                  setFormEdicion({
                                    ...formEdicion,
                                    descuento_activo: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                              />
                              <span className="text-xs font-extrabold text-[#071d54]">
                                Aplicar tarifa excepcional con descuento
                              </span>
                            </label>

                            {formEdicion.descuento_activo && (
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-[#071d54]">
                                  Nueva tarifa ($/lb):
                                </span>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  required
                                  value={formEdicion.tarifa_personalizada}
                                  onChange={(e) =>
                                    setFormEdicion({
                                      ...formEdicion,
                                      tarifa_personalizada: e.target.value,
                                    })
                                  }
                                  placeholder="Ej. 5.50"
                                  className="font-mono w-24 px-2.5 py-1.5 rounded-lg border border-red-300 bg-white text-xs font-bold text-red-700 focus:outline-none focus:border-red-600"
                                />
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditandoId(null)}
                            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            disabled={guardandoEdicion}
                            className="inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-red-600 disabled:opacity-60 text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>
                              {guardandoEdicion ? 'Guardando...' : 'Guardar cambios'}
                            </span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#071d54]">
                            Detalle completo y cálculo de tarifa
                          </p>
                          <span className="text-[11px] text-slate-500">
                            Tarifa aplicada:{' '}
                            <span className="font-mono font-bold text-[#071d54]">
                              ${calculo.tarifaLb.toFixed(2)} USD/lb
                            </span>{' '}
                            ({calculo.tieneDescuento ? 'Tarifa excepcional con descuento' : `${origenTexto} • ${pkg.tipo_envio}`})
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                              <ShoppingBag className="w-3 h-3 text-red-600" />
                              Plataforma
                            </p>
                            <p className="font-bold text-[#071d54] mt-1">
                              {pkg.transportista}
                            </p>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                              <Globe className="w-3 h-3 text-red-600" />
                              Procedencia / Vía
                            </p>
                            <p className="font-bold text-[#071d54] mt-1">
                              {origenTexto} • {pkg.tipo_envio}
                            </p>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                              <Scale className="w-3 h-3 text-red-600" />
                              Peso Registrado
                            </p>
                            <p className="font-mono font-bold text-[#071d54] mt-1">
                              {pkg.libras !== null
                                ? `${pkg.libras} lb`
                                : 'Sin asignar'}
                            </p>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                              <DollarSign className="w-3 h-3 text-red-600" />
                              Tarifa y Total
                            </p>
                            <p className="font-mono font-extrabold text-[#071d54] mt-1">
                              {calculo.total !== null
                                ? `$${calculo.total.toFixed(2)} USD`
                                : `$${calculo.tarifaLb.toFixed(2)}/lb (Pendiente peso)`}
                            </p>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3 text-red-600" />
                              Fecha y Hora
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

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => iniciarEdicion(e, pkg)}
                              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:border-[#071d54] text-[#071d54] text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 text-red-600" />
                              <span>Editar pedido / estado</span>
                            </button>

                            {pkg.estado !== 'Recibido' && (
                              <button
                                type="button"
                                onClick={(e) => marcarComoRecibido(e, pkg.id)}
                                className="inline-flex items-center gap-1.5 border border-[#071d54] bg-white hover:bg-[#071d54] text-[#071d54] hover:text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                              >
                                <PackageCheck className="w-3.5 h-3.5" />
                                <span>Confirmar Recibido</span>
                              </button>
                            )}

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
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Rastreo 100% Automático */}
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
