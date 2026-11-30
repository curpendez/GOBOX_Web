// src/components/Chatbot.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageSquare, X, Send, Bot, ArrowRight } from 'lucide-react';
import {
  NOMBRE_AGENCIA,
  SIGLAS_AGENCIA,
  WHATSAPP_DISPLAY,
} from '@/config/agencia';

interface Mensaje {
  autor: 'bot' | 'usuario';
  texto: string;
  enlaceRastreo?: boolean;
}

export default function Chatbot() {
  const [abierto, setAbierto] = useState(false);
  const [input, setInput] = useState('');
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      autor: 'bot',
      texto: `¡Hola! Soy el asistente virtual de ${NOMBRE_AGENCIA} (${SIGLAS_AGENCIA}). ¿En qué te puedo ayudar hoy?`,
    },
  ]);

  const procesarMensaje = (textoUsuario: string) => {
    if (!textoUsuario.trim()) return;

    const nuevosMensajes: Mensaje[] = [
      ...mensajes,
      { autor: 'usuario', texto: textoUsuario },
    ];
    setMensajes(nuevosMensajes);
    setInput('');

    const textoLimpio = textoUsuario.trim().toUpperCase();

    if (
      textoLimpio.includes('RASTRE') ||
      textoLimpio.includes('GUIA') ||
      textoLimpio.includes('GUÍA') ||
      textoLimpio.includes('PAQUETE') ||
      textoLimpio.includes('TRACK') ||
      /\d{3,}/.test(textoLimpio)
    ) {
      setTimeout(() => {
        setMensajes([
          ...nuevosMensajes,
          {
            autor: 'bot',
            texto:
              'Puedes consultar el estado de tu envío ingresando tu número de guía en nuestra sección de rastreo:',
            enlaceRastreo: true,
          },
        ]);
      }, 300);
      return;
    }

    let respuesta = `Puedo ayudarte con tarifas, horarios o el rastreo de tu envío. También puedes escribirnos por WhatsApp al ${WHATSAPP_DISPLAY}.`;

    if (
      textoLimpio.includes('TARIFA') ||
      textoLimpio.includes('PRECIO') ||
      textoLimpio.includes('COTIZAR')
    ) {
      respuesta =
        'Nuestras tarifas desde Estados Unidos son de $6.50/lb Aéreo y $2.50/lb Marítimo (cálculo exacto sin redondear libras). También contamos con opción de envío a domicilio a acordar y envíos desde China.';
    } else if (
      textoLimpio.includes('HORARIO') ||
      textoLimpio.includes('UBICACION') ||
      textoLimpio.includes('DIRECCION') ||
      textoLimpio.includes('DIRECCIÓN')
    ) {
      respuesta =
        'Consulta nuestras direcciones aéreas y marítimas en Estados Unidos y China en la sección "Puntos de Recepción".';
    } else if (
      textoLimpio.includes('ASESOR') ||
      textoLimpio.includes('WHATSAPP')
    ) {
      respuesta = `Escríbenos directo a nuestro WhatsApp oficial de ${NOMBRE_AGENCIA}: ${WHATSAPP_DISPLAY}.`;
    }

    setTimeout(() => {
      setMensajes([...nuevosMensajes, { autor: 'bot', texto: respuesta }]);
    }, 300);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!abierto ? (
        <button
          onClick={() => setAbierto(true)}
          className="flex items-center gap-2 bg-[#071d54] hover:bg-blue-900 text-white px-4 py-3 rounded-full shadow-lg transition-all cursor-pointer"
        >
          <MessageSquare className="w-5 h-5 text-sky-400" />
          <span className="font-medium text-sm">Asistente {SIGLAS_AGENCIA}</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-[#071d54] text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-sky-400" />
              <span className="font-semibold text-sm">
                Soporte {NOMBRE_AGENCIA}
              </span>
            </div>
            <button
              onClick={() => setAbierto(false)}
              className="hover:text-blue-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 h-72 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl max-w-[85%] ${
                  m.autor === 'usuario'
                    ? 'bg-blue-700 text-white ml-auto rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                }`}
              >
                <p>{m.texto}</p>
                {m.enlaceRastreo && (
                  <Link
                    href="/rastreo"
                    onClick={() => setAbierto(false)}
                    className="mt-2 inline-flex items-center gap-1.5 bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-3 py-2 rounded-lg transition"
                  >
                    <span>Ir a Rastreo de Paquetes</span>
                    <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-slate-100 flex gap-1.5 overflow-x-auto border-t border-slate-200">
            {['Rastrear paquete', 'Tarifas', 'Direcciones'].map((opcion) => (
              <button
                key={opcion}
                onClick={() => procesarMensaje(opcion)}
                className="text-xs bg-white hover:bg-blue-50 text-[#071d54] border border-slate-200 px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer"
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
              className="bg-[#071d54] hover:bg-blue-900 text-white p-2 rounded-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
