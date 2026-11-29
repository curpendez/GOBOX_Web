// src/app/contacto/page.tsx
import { MessageCircle, Mail, Instagram, PhoneCall } from 'lucide-react';
import { WHATSAPP_DISPLAY, crearEnlaceWhatsApp } from '@/config/agencia';

export default function ContactoPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-8 h-8 text-blue-800" />
            Contáctanos
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Nuestro equipo de Connect Logística Global está listo para atender tus consultas y cotizaciones.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <a
            href={crearEnlaceWhatsApp('Hola Connect Logística Global, necesito ayuda con un envío.')}
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 transition space-y-2"
          >
            <MessageCircle className="w-7 h-7 text-emerald-600" />
            <h2 className="font-bold text-slate-900">WhatsApp Oficial</h2>
            <p className="text-sm font-semibold text-emerald-700">{WHATSAPP_DISPLAY}</p>
            <p className="text-xs text-slate-600">Atención directa e inmediata.</p>
          </a>

          <a
            href="mailto:info@connectlogistica.ni"
            className="p-5 rounded-2xl border border-blue-200 bg-blue-50/60 hover:bg-blue-50 transition space-y-2"
          >
            <Mail className="w-7 h-7 text-blue-800" />
            <h2 className="font-bold text-slate-900">Correo Electrónico</h2>
            <p className="text-sm font-semibold text-blue-800">info@connectlogistica.ni</p>
            <p className="text-xs text-slate-600">Cotizaciones empresariales y soporte.</p>
          </a>

          <a
            href="https://instagram.com/connectlogistica.ni"
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition space-y-2"
          >
            <Instagram className="w-7 h-7 text-blue-900" />
            <h2 className="font-bold text-slate-900">Instagram</h2>
            <p className="text-sm font-semibold text-blue-900">@connectlogistica.ni</p>
            <p className="text-xs text-slate-600">Novedades, tarifas y salidas.</p>
          </a>
        </div>
      </div>
    </div>
  );
}
