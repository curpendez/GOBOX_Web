// src/components/AsistenteIA.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { NOMBRE_AGENCIA } from '@/config/agencia';

interface Mensaje {
  rol: 'user' | 'model';
  texto: string;
}

export default function AsistenteIA() {
  const { usuario } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [input, setInput] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      rol: 'model',
      texto: `¡Hola! Qué tal, ¿en qué te echo una mano con tus pedidos o envíos en ${NOMBRE_AGENCIA}?`,
    },
  ]);

  const finChatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    finChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, abierto]);

  const enviarMensaje = async (e: React.FormEvent) => {
    e.preventDefault();
    const textoLimpio = input.trim();
    if (!textoLimpio || enviando) return;

    const nuevosMensajes: Mensaje[] = [...mensajes, { rol: 'user', texto: textoLimpio }];
    setMensajes(nuevosMensajes);
    setInput('');
    setEnviando(true);

    try {
      const historialFormateado = nuevosMensajes.slice(1, -1).map((m) => ({
        role: m.rol,
        parts: [{ text: m.texto }],
      }));

      const res = await fetch('/api/asistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: textoLimpio,
          historial: historialFormateado,
          contextoUsuario: usuario
            ? {
                nombre: usuario.nombre,
                codigo_cliente: usuario.codigo_cliente,
                rol: usuario.rol,
              }
            : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensajes((prev) => [
          ...prev,
          { rol: 'model', texto: `Ocurrió un error: ${data.error || 'Intenta de nuevo.'}` },
        ]);
      } else {
        setMensajes((prev) => [...prev, { rol: 'model', texto: data.respuesta }]);
      }
    } catch {
      setMensajes((prev) => [
        ...prev,
        { rol: 'model', texto: 'Error de conexión. Verifica tu internet e intenta nuevamente.' },
      ]);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {abierto ? (
        <div className="w-[340px] sm:w-[380px] h-[480px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div className="bg-[#071d54] border-b-2 border-red-600 text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <div>
                <p className="text-sm font-extrabold leading-tight">{NOMBRE_AGENCIA}</p>
                <p className="text-[11px] text-blue-200">Atención en línea</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="text-blue-200 hover:text-white p-1 rounded-lg cursor-pointer"
              aria-label="Cerrar chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/70">
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    m.rol === 'user'
                      ? 'bg-[#071d54] text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.texto}
                </div>
              </div>
            ))}

            {enviando && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 px-3.5 py-2.5 rounded-2xl rounded-bl-sm text-xs text-slate-500 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600" />
                  <span>Escribiendo...</span>
                </div>
              </div>
            )}
            <div ref={finChatRef} />
          </div>

          <form
            onSubmit={enviarMensaje}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#071d54]"
            />
            <button
              type="submit"
              disabled={enviando || !input.trim()}
              className="bg-[#071d54] hover:bg-red-600 disabled:opacity-50 text-white p-2.5 rounded-xl transition-colors cursor-pointer"
              aria-label="Enviar"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="bg-[#071d54] hover:bg-blue-950 text-white border-b-2 border-red-600 px-4 py-3.5 rounded-full shadow-xl flex items-center gap-2.5 font-bold text-xs transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-red-400" />
          <span>Asistente en línea</span>
        </button>
      )}
    </div>
  );
}