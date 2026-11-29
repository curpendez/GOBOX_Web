'use client';

import { useState } from 'react';
import { MessageSquare, X, Send, Bot } from 'lucide-react';

interface Mensaje {
  autor: 'bot' | 'usuario';
  texto: string;
}

export default function Chatbot() {
  const [abierto, setAbierto] = useState(false);
  const [input, setInput] = useState('');
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      autor: 'bot',
      texto: '¡Hola! Soy el asistente virtual de GOBOX. Puedes escribir un código de guía (ej. PKG-101) o elegir una opción:',
    },
  ]);

  const procesarMensaje = async (textoUsuario: string) => {
    if (!textoUsuario.trim()) return;

    const nuevosMensajes: Mensaje[] = [...mensajes, { autor: 'usuario', texto: textoUsuario }];
    setMensajes(nuevosMensajes);
    setInput('');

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

    let respuesta = 'No entendí bien tu consulta. Puedes escribir tu número de guía (ej. PKG-101) o escribirnos a WhatsApp al +505 89078405.';

    if (textoLimpio.includes('TARIFA') || textoLimpio.includes('PRECIO') || textoLimpio.includes('COTIZAR')) {
      respuesta = 'Nuestras tarifas locales inician desde $3.50 USD (paquetes hasta 5 lb). Para envíos departamentales van desde $6.00 USD.';
    } else if (textoLimpio.includes('HORARIO') || textoLimpio.includes('UBICACION')) {
      respuesta = 'Atendemos de Lunes a Viernes de 8:00 AM a 6:00 PM y Sábados de 8:00 AM a 2:00 PM.';
    } else if (textoLimpio.includes('ASESOR') || textoLimpio.includes('WHATSAPP')) {
      respuesta = 'Puedes escribirnos directo a nuestro WhatsApp: +505 89078405.';
    }

    setTimeout(() => {
      setMensajes([...nuevosMensajes, { autor: 'bot', texto: respuesta }]);
    }, 350);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!abierto ? (
        <button
          onClick={() => setAbierto(true)}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <MessageSquare className="w-5 h-5 text-orange-400" />
          <span className="font-medium text-sm">Asistente GOBOX</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-blue-900 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-orange-400" />
              <span className="font-semibold text-sm">Soporte GOBOX</span>
            </div>
            <button onClick={() => setAbierto(false)} className="hover:text-blue-200 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 h-72 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl max-w-[85%] ${
                  m.autor === 'usuario'
                    ? 'bg-orange-500 text-white ml-auto rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                }`}
              >
                {m.texto}
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-slate-100 flex gap-1.5 overflow-x-auto border-t border-slate-200">
            {['Tarifas', 'Horarios', 'PKG-101'].map((opcion) => (
              <button
                key={opcion}
                onClick={() => procesarMensaje(opcion)}
                className="text-xs bg-white hover:bg-orange-50 text-blue-900 border border-slate-200 px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer"
              >
                {opcion}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              procesarMensaje(input);
            }}
            className="p-2 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda o guía..."
              className="flex-1 text-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-slate-800"
            />
            <button
              type="submit"
              className="bg-blue-900 hover:bg-blue-800 text-white p-2 rounded-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
