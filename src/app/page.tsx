// src/app/page.tsx
import Link from 'next/link';
import {
  Search,
  Calculator,
  Plane,
  Ship,
  Truck,
  MessageCircle,
} from 'lucide-react';
import LogoCGL from '@/components/LogoCGL';
import SeccionNovedades from '@/components/SeccionNovedades';
import {
  NOMBRE_AGENCIA,
  ESLOGAN_AGENCIA,
  INSTAGRAM_HANDLE,
} from '@/config/agencia';

export default function HomePage() {
  return (
    <div className="space-y-12 pb-14">
      {/* Portada principal azul alineada al nuevo logo CGL */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#05153d] via-[#071d54] to-[#0c3585] text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-sky-400 via-transparent to-transparent" />

        <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-sky-300">
                <span>Agencia de Envíos • {INSTAGRAM_HANDLE}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {NOMBRE_AGENCIA}:{' '}
                <span className="text-sky-400">{ESLOGAN_AGENCIA}</span>
              </h1>

              <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0">
                Gestionamos tus envíos internacionales aéreos y marítimos con rapidez, seguridad y rastreo en tiempo real desde un solo lugar.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/rastreo"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-[#071d54] hover:bg-sky-50 font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition"
                >
                  <Search className="w-5 h-5 text-blue-700" />
                  <span>Rastrear Paquete</span>
                </Link>

                <Link
                  href="/cotizar"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-700/70 hover:bg-blue-600 border border-white/25 text-white font-bold px-6 py-3.5 rounded-xl transition"
                >
                  <Calculator className="w-5 h-5 text-sky-300" />
                  <span>Cotizar Envío</span>
                </Link>

                <Link
                  href="/contacto"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl shadow-md transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Contactar</span>
                </Link>
              </div>
            </div>

            {/* Tarjeta visual de marca CGL */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-7 rounded-3xl shadow-2xl max-w-sm w-full text-center space-y-5">
                <LogoCGL className="w-44 h-44 mx-auto shadow-xl border-4 border-white/20" />
                <div>
                  <h2 className="text-xl font-extrabold tracking-wide">
                    <span className="text-sky-400">CONNECT</span>{' '}
                    <span className="text-white">GLOBAL LOGISTIC</span>
                  </h2>
                  <p className="text-xs tracking-widest uppercase text-slate-200 mt-1 font-semibold">
                    {ESLOGAN_AGENCIA}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-xs">
                  <div className="bg-[#05153d]/60 p-2.5 rounded-xl">
                    <Plane className="w-5 h-5 mx-auto text-sky-400 mb-1" />
                    <span className="font-semibold">Aéreo</span>
                  </div>
                  <div className="bg-[#05153d]/60 p-2.5 rounded-xl">
                    <Ship className="w-5 h-5 mx-auto text-sky-400 mb-1" />
                    <span className="font-semibold">Marítimo</span>
                  </div>
                  <div className="bg-[#05153d]/60 p-2.5 rounded-xl">
                    <Truck className="w-5 h-5 mx-auto text-sky-400 mb-1" />
                    <span className="font-semibold">A Domicilio</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección vinculada de Novedades */}
      <SeccionNovedades />
    </div>
  );
}
