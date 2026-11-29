'use client';

import { useState } from 'react';
import {
  Phone,
  Mail,
  Bot,
  Send,
  MessageSquare,
  CheckCircle2,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Mensaje {
  autor: 'bot' | 'usuario';
  texto: string;
}

export default function ContactoAsistenciaPage() {
  const { usuario } = useAuth();

  const [nombreForm, setNombreForm] = useState(usuario ? usuario.nombre : '');
  const [correoForm, setCorreoForm] = useState(usuario ? usuario.email : '');
  const [asuntoForm, setAsuntoForm] = useState('');
  const [enviado, setEnviado] = useState(false);

  const [inputChat, setInputChat] = useState('');
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      autor: 'bot',
      texto:
        '¡Hola! Bienvenido al centro de soporte de GOBOX. Escribe tu número de guía (ej. PKG-101) o selecciona una consulta rápida.',
    },
  ]);

  const whatsappUrl = `https://wa.me/50589078405?text=${encodeURIComponent(
    `Hola GOBOX, soy ${usuario ? usuario.nombre : 'un cliente'} y necesito atención personalizada.`
  )}`;

  const mailtoUrl = `mailto:contacto@gobox.com?subject=${encodeURIComponent(
    'Atención al Cliente - GOBOX'
  )}`;

  const handleEnviarFormulario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asuntoForm.trim()) return;
    setEnviado(true);
    setAsuntoForm('');
  };

  const procesarMensajeChat = async (textoUsuario: string) => {
    if (!textoUsuario.trim()) return;

    const nuevosMensajes: Mensaje[] = [...mensajes, { autor: 'usuario', texto: textoUsuario }];
    setMensajes(nuevosMensajes);
    setInputChat('');

    const textoLimpio = textoUsuario.trim().toUpperCase();
    const matchGuia = textoLimpio.match(/PKG-\d+/);

    if (matchGuia) {
      const codigo = matchGuia[0];
      try {
        const res = await fetch(`/api/rastrear?guia=${codigo}`);
        const data = await res.json();
        if (res.ok) {
          setMensajes([
            ...nuevosMensajes,
            {
              autor: 'bot',
              texto: `📦 Guía ${data.codigo}: "${data.estado}" en ${data.ubicacion} (${data.actualizacion}).`,
            },
          ]);
        } else {
          setMensajes([...nuevosMensajes, { autor: 'bot', texto: data.error }]);
        }
      } catch {
        setMensajes([...nuevosMensajes, { autor: 'bot', texto: 'Error al consultar el rastreador.' }]);
      }
      return;
    }

    let respuesta =
      'Puedo ayudarte con tarifas, horarios, puntos de entrega o rastreo de guías (ej. PKG-101). Si prefieres atención humana, usa el botón de WhatsApp (+505 89078405).';

    if (textoLimpio.includes('TARIFA') || textoLimpio.includes('PRECIO')) {
      respuesta =
        'Tarifas locales desde $3.50 USD (hasta 5 lb) y envíos departamentales desde $6.00 USD.';
    } else if (textoLimpio.includes('HORARIO')) {
      respuesta =
        'Atendemos de Lunes a Viernes de 8:00 AM a 6:00 PM y Sábados de 8:00 AM a 2:00 PM.';
    } else if (textoLimpio.includes('RECOLECCION') || textoLimpio.includes('RECOLECCIÓN')) {
      respuesta =
        'Para programar una recolección a domicilio, envíanos tu dirección exacta por WhatsApp al +505 89078405 o completa el formulario.';
    }

    setTimeout(() => {
      setMensajes([...nuevosMensajes, { autor: 'bot', texto: respuesta }]);
    }, 350);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-8 h-8 text-orange-500" />
          Contáctanos y Asistencia Virtual
        </h1>
        <p className="text-slate-600 mt-1">
          Comunícate directamente con nuestro equipo GOBOX por WhatsApp, correo electrónico o resuelve tus dudas al instante con nuestro asistente.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-emerald-600 hover:bg-emerald-700 text-white p-6 rounded-2xl shadow-md flex items-center justify-between transition"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Respuesta Inmediata
            </span>
            <h2 className="text-xl font-bold mt-1">Chat Directo por WhatsApp</h2>
            <p className="text-xs text-emerald-100 mt-1">+505 89078405 • Atención personalizada</p>
          </div>
          <Phone className="w-10 h-10 text-emerald-100 shrink-0" />
        </a>

        <a
          href={mailtoUrl}
          className="bg-blue-950 hover:bg-blue-900 text-white p-6 rounded-2xl shadow-md flex items-center justify-between transition"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Soporte Formal y Cotizaciones
            </span>
            <h2 className="text-xl font-bold mt-1">Correo Electrónico Directo</h2>
            <p className="text-xs text-blue-200 mt-1">contacto@gobox.com</p>
          </div>
          <Mail className="w-10 h-10 text-blue-200 shrink-0" />
        </a>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-orange-500" />
            Envíanos un Mensaje
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Déjanos tu consulta y un asesor te responderá a tu correo en menos de 2 horas hábiles.
          </p>

          {enviado ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-base">¡Mensaje enviado con éxito!</h3>
              <p className="text-xs text-emerald-700">
                Nuestro equipo operativo GOBOX ha recibido tu solicitud y te contactará pronto.
              </p>
              <button
                onClick={() => setEnviado(false)}
                className="mt-2 text-xs font-bold text-emerald-800 underline cursor-pointer"
              >
                Enviar otra consulta
              </button>
            </div>
          ) : (
            <form onSubmit={handleEnviarFormulario} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  required
                  value={nombreForm}
                  onChange={(e) => setNombreForm(e.target.value)}
                  placeholder="Ej. Carlos Pérez"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  value={correoForm}
                  onChange={(e) => setCorreoForm(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Detalle de tu consulta o solicitud
                </label>
                <textarea
                  rows={4}
                  required
                  value={asuntoForm}
                  onChange={(e) => setAsuntoForm(e.target.value)}
                  placeholder="Escribe aquí tu consulta, número de guía o solicitud de recolección..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Enviar Solicitud</span>
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Horario de soporte humano: Lun - Vie 8:00 AM a 6:00 PM</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-blue-900 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bot className="w-6 h-6 text-orange-400" />
              <div>
                <h2 className="font-bold text-base">Asistencia Virtual GOBOX 24/7</h2>
                <p className="text-xs text-blue-100">Consultas de guías, tarifas y horarios</p>
              </div>
            </div>
            <span className="bg-emerald-400 text-slate-950 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              En línea
            </span>
          </div>

          <div className="p-5 flex-1 h-80 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl max-w-[85%] ${
                  m.autor === 'usuario'
                    ? 'bg-orange-500 text-white ml-auto rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                }`}
              >
                {m.texto}
              </div>
            ))}
          </div>

          <div className="px-4 py-2.5 bg-slate-100 flex gap-2 overflow-x-auto border-t border-slate-200">
            {['Tarifas', 'Horarios', 'Recolección', 'PKG-101'].map((opcion) => (
              <button
                key={opcion}
                onClick={() => procesarMensajeChat(opcion)}
                className="text-xs bg-white hover:bg-orange-50 text-blue-900 border border-slate-200 px-3 py-1 rounded-full whitespace-nowrap cursor-pointer font-medium"
              >
                {opcion}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              procesarMensajeChat(inputChat);
            }}
            className="p-3 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              value={inputChat}
              onChange={(e) => setInputChat(e.target.value)}
              placeholder="Escribe tu pregunta o código de guía..."
              className="flex-1 text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-800"
            />
            <button
              type="submit"
              className="bg-blue-900 hover:bg-blue-800 text-white px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
