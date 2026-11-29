// src/app/contacto/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  PhoneCall,
  Info,
  Calculator,
  MessageCircle,
  ArrowRight,
  Mail,
  Instagram,
  User,
  MapPin,
} from 'lucide-react';
import { WHATSAPP_DISPLAY, crearEnlaceWhatsApp } from '@/config/agencia';
import { LISTA_DEPARTAMENTOS } from '@/config/nicaragua';

export default function ContactoPage() {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<'ninguna' | 'informacion'>('ninguna');
  const [nombre, setNombre] = useState('');
  const [departamento, setDepartamento] = useState<string>(LISTA_DEPARTAMENTOS[0]);

  const manejarEnvioInformacion = (e: React.FormEvent) => {
    e.preventDefault();
    const nombreCliente = nombre.trim() || 'Cliente';
    const mensaje = `Hola Connect Logística Global, solicito información sobre sus servicios:\n• Nombre: ${nombreCliente}\n• Departamento: ${departamento}`;
    window.open(crearEnlaceWhatsApp(mensaje), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-8 h-8 text-blue-800" />
            Contactar con Connect Logística Global
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Selecciona el motivo de tu consulta para brindarte atención personalizada.
          </p>
        </div>

        {/* Pantalla de 2 opciones principales */}
        <div className="grid sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setOpcionSeleccionada('informacion')}
            className={`p-6 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between space-y-4 ${
              opcionSeleccionada === 'informacion'
                ? 'border-blue-900 bg-blue-50 ring-2 ring-blue-900/15'
                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
            }`}
          >
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-blue-900 text-white flex items-center justify-center">
                <Info className="w-6 h-6 text-sky-300" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Solo información
              </h2>
              <p className="text-xs text-slate-600">
                Consultas generales sobre casilleros, horarios, recepción de paquetes o funcionamiento del servicio.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-800">
              <span>Completar datos rápidos</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          <Link
            href="/cotizar"
            className="p-6 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Calculator className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Cotización
              </h2>
              <p className="text-xs text-slate-600">
                Calcula el costo de tu envío según país de origen, modalidad aérea o marítima, peso y destino.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 group-hover:translate-x-1 transition">
              <span>Ir a pantalla de cotización</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>

        {/* Formulario desplegado al elegir "Solo información" */}
        {opcionSeleccionada === 'informacion' && (
          <form
            onSubmit={manejarEnvioInformacion}
            className="p-6 rounded-2xl bg-slate-50 border border-blue-200 space-y-4"
          >
            <h3 className="font-extrabold text-slate-900 text-base">
              Solicitud de Información
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-800" />
                  <span>Tu nombre</span>
                </label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Carlos Peña"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-800" />
                  <span>Departamento</span>
                </label>
                <select
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm focus:outline-none focus:border-blue-700 cursor-pointer"
                >
                  {LISTA_DEPARTAMENTOS.map((depto) => (
                    <option key={depto} value={depto}>
                      {depto}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Continuar a WhatsApp ({WHATSAPP_DISPLAY})</span>
              </button>
            </div>
          </form>
        )}

        {/* Canales adicionales */}
        <div className="pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-4">
          <a
            href="mailto:info@connectlogistica.ni"
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition flex items-center gap-3"
          >
            <Mail className="w-6 h-6 text-blue-800 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900">Correo Electrónico</p>
              <p className="text-xs text-blue-800 font-semibold">info@connectlogistica.ni</p>
            </div>
          </a>

          <a
            href="https://instagram.com/connectlogistica.ni"
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition flex items-center gap-3"
          >
            <Instagram className="w-6 h-6 text-blue-900 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900">Instagram Oficial</p>
              <p className="text-xs text-blue-900 font-semibold">@connectlogistica.ni</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}