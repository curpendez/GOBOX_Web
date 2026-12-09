'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  UserCheck,
  PlusCircle,
  Shield,
  Hash,
  UserPlus,
  User,
  CheckCircle2,
  Search,
  X,
  ArrowRight,
  Globe,
  Plane,
  Ship,
  Scale,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { NOMBRE_AGENCIA } from '@/config/agencia';

interface ClienteMatch {
  id: string;
  nombre: string;
  email: string;
  codigo_cliente: string;
}

interface PaqueteRecienGuardado {
  codigo_guia: string;
  descripcion: string;
  transportista: string;
  pais_origen: string;
  tipo_envio: string;
  libras: number | null;
  estado: 'No entregado' | 'Entregado';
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

export default function RegistrarPaquetePage() {
  const { usuario, cargando } = useAuth();

  const [codigoGuia, setCodigoGuia] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [libras, setLibras] = useState('');
  const [paisOrigen, setPaisOrigen] = useState<'Estados Unidos' | 'China'>('Estados Unidos');
  const [tipoEnvio, setTipoEnvio] = useState<'Aéreo' | 'Marítimo'>('Aéreo');
  const [plataforma, setPlataforma] = useState('Amazon');
  const [otraPlataforma, setOtraPlataforma] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [recienGuardados, setRecienGuardados] = useState<PaqueteRecienGuardado[]>([]);
  const [guiaRastreando, setGuiaRastreando] = useState<string | null>(null);
  const autoFormRef = useRef<HTMLFormElement>(null);

  const [modoRegistroAdmin, setModoRegistroAdmin] = useState<'propio' | 'cliente'>('propio');
  const [busquedaCodigo, setBusquedaCodigo] = useState('');
  const [clientesCoincidentes, setClientesCoincidentes] = useState<ClienteMatch[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<ClienteMatch | null>(null);
  const [buscandoClientes, setBuscandoClientes] = useState(false);
  const [avisoAdmin, setAvisoAdmin] = useState('');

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

  useEffect(() => {
    if (guiaRastreando && autoFormRef.current) {
      autoFormRef.current.submit();
    }
  }, [guiaRastreando]);

  const manejarGuardarPaquete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario?.id || !codigoGuia.trim() || !descripcion.trim()) return;

    const plataformaFinal =
      plataforma === 'Otras' ? otraPlataforma.trim() : plataforma;

    if (plataforma === 'Otras' && !plataformaFinal) {
      alert('Por favor escribe el nombre de la plataforma o tienda.');
      return;
    }

    const esAdminParaCliente =
      usuario.rol === 'admin' && modoRegistroAdmin === 'cliente';

    if (esAdminParaCliente && !clienteSeleccionado) {
      alert('Selecciona un cliente válido usando su código único de 6 dígitos.');
      return;
    }

    const librasNumericas =
      libras.trim() !== '' && !Number.isNaN(Number(libras))
        ? Number(parseFloat(libras).toFixed(2))
        : null;

    if (librasNumericas !== null && librasNumericas < 0) {
      alert('El peso en libras no puede ser negativo.');
      return;
    }

    const userIdDestino = esAdminParaCliente ? clienteSeleccionado!.id : usuario.id;
    const registradoPorValor = esAdminParaCliente ? 'Administrador' : 'Cliente';
    const guiaLimpia = codigoGuia.trim().toUpperCase();

    setGuardando(true);
    setAvisoAdmin('');

    let estadoInicial: 'No entregado' | 'Entregado' = 'No entregado';
    try {
      const scanRes = await fetch('/api/rastrear-estado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guias: [guiaLimpia] }),
      });
      if (scanRes.ok) {
        const scanData = await scanRes.json();
        if (scanData?.resultados?.[guiaLimpia] === 'Entregado') {
          estadoInicial = 'Entregado';
        }
      }
    } catch {
      estadoInicial = 'No entregado';
    }

    const { error } = await supabase.from('trackings').insert({
      user_id: userIdDestino,
      codigo_guia: guiaLimpia,
      descripcion: descripcion.trim(),
      libras: librasNumericas,
      transportista: plataformaFinal,
      pais_origen: paisOrigen,
      tipo_envio: tipoEnvio,
      registrado_por: registradoPorValor,
      estado: estadoInicial,
    });

    if (error) {
      alert(`Error al guardar el paquete: ${error.message}`);
    } else {
      setRecienGuardados((prev) => [
        {
          codigo_guia: guiaLimpia,
          descripcion: descripcion.trim(),
          transportista: plataformaFinal,
          pais_origen: paisOrigen,
          tipo_envio: tipoEnvio,
          libras: librasNumericas,
          estado: estadoInicial,
        },
        ...prev,
      ]);

      setCodigoGuia('');
      setDescripcion('');
      setLibras('');
      setOtraPlataforma('');

      if (esAdminParaCliente) {
        setAvisoAdmin(
          `Paquete ${guiaLimpia} (${estadoInicial}) asignado a ${clienteSeleccionado!.nombre} (${clienteSeleccionado!.codigo_cliente}).`
        );
        setClienteSeleccionado(null);
        setBusquedaCodigo('');
        setClientesCoincidentes([]);
      }
    }
    setGuardando(false);
  };

  if (cargando) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16 text-center text-xs font-bold uppercase tracking-widest text-[#071d54]/60">
        Cargando formulario...
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-14">
        <div className="bg-white border-t-4 border-red-600 border-x border-b border-slate-200 p-8 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <UserCheck className="w-8 h-8 text-[#071d54] shrink-0 mt-0.5" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#071d54]">
                Inicia sesión para registrar tus paquetes
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Obtén tu código único de casillero en {NOMBRE_AGENCIA} para envíos desde Estados Unidos y China.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-6 py-3.5 rounded-xl whitespace-nowrap transition-colors"
          >
            Ingresar / Crear cuenta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-600">
            Registro de Envíos
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#071d54] mt-1 flex items-center gap-2.5">
            <PlusCircle className="w-7 h-7 text-[#071d54]" />
            Registrar Paquete
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cliente: <span className="font-bold text-[#071d54]">{usuario.nombre}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#071d54] text-white px-4 py-2.5 rounded-xl flex items-center gap-2.5 shadow-sm">
            <Hash className="w-4 h-4 text-red-400" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-blue-200 font-bold">
                Código Único
              </p>
              <p className="font-mono text-base font-bold tracking-[0.2em] text-white">
                {usuario.codigo_cliente}
              </p>
            </div>
          </div>

          <Link
            href="/mis-pedidos"
            className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:border-[#071d54] text-[#071d54] text-xs font-bold px-4 py-3 rounded-xl transition"
          >
            <span>Ver Mis Pedidos</span>
            <ArrowRight className="w-3.5 h-3.5 text-red-600" />
          </Link>
        </div>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {usuario.rol === 'admin' && (
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-4">
            <div className="flex items-center gap-2 text-[#071d54] font-extrabold text-xs uppercase tracking-wider">
              <Shield className="w-4 h-4 text-red-600" />
              <span>Control Administrativo: Destinatario del Registro</span>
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
                    : 'bg-white text-[#071d54] border-slate-300 hover:border-[#071d54]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Mi paquete personal</span>
              </button>

              <button
                type="button"
                onClick={() => setModoRegistroAdmin('cliente')}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  modoRegistroAdmin === 'cliente'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-[#071d54] border-slate-300 hover:border-red-600'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Asignar a un cliente</span>
              </button>
            </div>

            {modoRegistroAdmin === 'cliente' && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-[#071d54]">
                  Código único del cliente (6 dígitos: 3 números y 3 letras)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={busquedaCodigo}
                  onChange={(e) => {
                    setBusquedaCodigo(e.target.value.toUpperCase());
                    setClienteSeleccionado(null);
                  }}
                  placeholder="Ej. 482KLP"
                  className="font-mono w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold tracking-[0.2em] uppercase focus:outline-none focus:border-[#071d54]"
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
                          <p className="text-sm font-bold text-[#071d54]">{cli.nombre}</p>
                          <p className="text-xs text-slate-500">{cli.email}</p>
                        </div>
                        <span className="font-mono bg-[#071d54] text-white text-xs font-bold px-2.5 py-1 rounded-lg tracking-widest">
                          {cli.codigo_cliente}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {clienteSeleccionado && (
                  <div className="flex items-center justify-between bg-white border border-blue-300 px-3.5 py-2.5 rounded-xl text-xs text-[#071d54]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-red-600" />
                      Cliente: {clienteSeleccionado.nombre} ({clienteSeleccionado.codigo_cliente})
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

        {avisoAdmin && (
          <div className="bg-blue-50 border border-blue-200 text-[#071d54] text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
            <span>{avisoAdmin}</span>
          </div>
        )}

        <form onSubmit={manejarGuardarPaquete} className="space-y-5">
          <div className="grid sm:grid-cols-12 gap-4">
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Número de Tracking *
              </label>
              <input
                type="text"
                required
                value={codigoGuia}
                onChange={(e) => setCodigoGuia(e.target.value)}
                placeholder="Ej. 1Z999AA10123456784"
                className="font-mono w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold uppercase focus:outline-none focus:border-[#071d54]"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Descripción del Contenido *
              </label>
              <input
                type="text"
                required
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej. Calzado deportivo y accesorios"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#071d54]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Libras (lb)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={libras}
                onChange={(e) => setLibras(e.target.value)}
                placeholder="Ej. 2.5"
                className="font-mono w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#071d54] focus:outline-none focus:border-[#071d54]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                País de Origen *
              </label>
              <select
                value={paisOrigen}
                onChange={(e) => setPaisOrigen(e.target.value as 'Estados Unidos' | 'China')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
              >
                <option value="Estados Unidos">Estados Unidos</option>
                <option value="China">China</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Modalidad de Envío *
              </label>
              <select
                value={tipoEnvio}
                onChange={(e) => setTipoEnvio(e.target.value as 'Aéreo' | 'Marítimo')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
              >
                <option value="Aéreo">Aéreo</option>
                <option value="Marítimo">Marítimo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Plataforma / Tienda *
              </label>
              <select
                value={plataforma}
                onChange={(e) => setPlataforma(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#071d54] bg-white focus:outline-none focus:border-[#071d54]"
              >
                {PLATAFORMAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {plataforma === 'Otras' && (
            <div>
              <label className="block text-xs font-bold text-[#071d54] mb-1.5">
                Nombre de la página o tienda *
              </label>
              <input
                type="text"
                required
                value={otraPlataforma}
                onChange={(e) => setOtraPlataforma(e.target.value)}
                placeholder="Ej. Walmart, BestBuy, Fashion Nova..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-red-300 bg-red-50/30 text-sm font-semibold focus:outline-none focus:border-red-600"
              />
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={guardando}
              className="bg-[#071d54] hover:bg-red-600 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-[0.14em] py-3.5 px-7 rounded-xl transition-colors cursor-pointer"
            >
              {guardando ? 'Escaneando y guardando...' : 'Guardar Paquete'}
            </button>
          </div>
        </form>
      </div>

      {recienGuardados.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#071d54]">
              Paquetes Guardados Recientemente
            </h2>
            <Link
              href="/mis-pedidos"
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Ir a Mis Pedidos →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recienGuardados.map((item, index) => (
              <div
                key={`${item.codigo_guia}-${index}`}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#071d54]">
                      {item.codigo_guia}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        item.estado === 'Entregado'
                          ? 'bg-blue-50 text-[#071d54] border border-[#071d54]/30'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {item.estado}
                    </span>
                    {item.libras !== null && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold bg-slate-100 text-[#071d54] px-2.5 py-0.5 rounded-full">
                        <Scale className="w-3 h-3 text-red-600" />
                        {item.libras} lb
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-50 text-[#071d54] px-2.5 py-0.5 rounded-full">
                      <Globe className="w-3 h-3 text-red-600" />
                      {item.pais_origen}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                      {item.tipo_envio === 'Marítimo' ? (
                        <Ship className="w-3 h-3 text-[#071d54]" />
                      ) : (
                        <Plane className="w-3 h-3 text-[#071d54]" />
                      )}
                      {item.tipo_envio}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {item.descripcion} • <span className="font-bold">{item.transportista}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGuiaRastreando(item.codigo_guia)}
                  className="inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Rastrear ahora</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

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
              target="iframeRastreoRegistro"
              className="hidden"
            >
              <input type="hidden" name="track" value={guiaRastreando} />
              <input type="hidden" name="tracking" value={guiaRastreando} />
              <input type="hidden" name="guia" value={guiaRastreando} />
            </form>

            <div className="w-full h-[420px] overflow-hidden bg-white">
              <iframe
                name="iframeRastreoRegistro"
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
