'use client';

import Link from 'next/link';
import { Phone, Search, Calculator, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function BienvenidaPage() {
  const { usuario } = useAuth();

  const whatsappUrl = `https://wa.me/50589078405?text=${encodeURIComponent(
    `Hola GOBOX, soy ${usuario ? usuario.nombre : 'un cliente'} y me gustaría solicitar información sobre un envío.`
  )}`;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-white flex flex-col items-center justify-center">
      <div className="max-w-6xl w-full mx-auto px-4 py-6">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-white">
          <img
            src="/portada-gobox.jpg"
            alt="GOBOX - Envío Express hasta la puerta de tu casa"
            className="w-full h-auto object-cover block"
          />

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Escribir a GOBOX por WhatsApp (+505 89078405)"
            className="hidden sm:block absolute bottom-3 right-4 w-72 h-12 rounded-xl hover:bg-emerald-500/10 transition cursor-pointer"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/rastreo"
            className="flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm py-3.5 px-4 rounded-2xl shadow-sm transition"
          >
            <Search className="w-4 h-4 text-orange-400" />
            <span>Rastrear Paquete</span>
          </Link>

          <Link
            href="/cotizacion"
            className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-3.5 px-4 rounded-2xl shadow-sm transition"
          >
            <Calculator className="w-4 h-4" />
            <span>Cotizar Envío</span>
          </Link>

          <Link
            href="/puntos"
            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm py-3.5 px-4 rounded-2xl transition"
          >
            <MapPin className="w-4 h-4 text-blue-700" />
            <span>Puntos de Recepción</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 px-4 rounded-2xl shadow-sm transition"
          >
            <Phone className="w-4 h-4" />
            <span>WhatsApp +505 89078405</span>
          </a>
        </div>
      </div>
    </div>
  );
}
