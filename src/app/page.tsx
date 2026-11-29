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
import LogoCLG from '@/components/LogoCLG';
import SeccionNovedades from '@/components/SeccionNovedades';

export default function HomePage() {
  return (
    <div className="space-y-12 pb-14">
      {/* Portada principal azul */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-sky-300 via-transparent to-transparent" />

        <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-sky-200">
                <span>Agencia de Envíos • @connectlogistica.ni</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Connect Logística Global:{' '}
                <span className="text-sky-300">Tu conexión con el mundo</span>
              </h1>

              <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0">
                Gestionamos tus envíos aéreos, marítimos y entregas nacionales con rapidez, seguridad y rastreo en tiempo real desde un solo lugar.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/rastreo"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-blue-950 hover:bg-sky-50 font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition"
                >
                  <Search className="w-5 h-5 text-blue-700" />
                  <span>Rastrear Paquete</span>
                </Link>

                <Link
                  href="/cotizar"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-700/70 hover:bg-blue-700 border border-white/25 text-white font-bold px-6 py-3.5 rounded-xl transition"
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

            {/* Tarjeta visual de marca CLG */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-7 rounded-3xl shadow-2xl max-w-sm w-full text-center space-y-5">
                <LogoCLG className="w-40 h-40 mx-auto shadow-xl border-4 border-white/25" />
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    CONNECT LOGÍSTICA GLOBAL
                  </h2>
                  <p className="text-xs tracking-widest uppercase text-sky-300 mt-1 font-semibold">
                    Tu conexión con el mundo
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-xs">
                  <div className="bg-blue-950/50 p-2.5 rounded-xl">
                    <Plane className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                    <span className="font-semibold">Aéreo</span>
                  </div>
                  <div className="bg-blue-950/50 p-2.5 rounded-xl">
                    <Ship className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                    <span className="font-semibold">Marítimo</span>
                  </div>
                  <div className="bg-blue-950/50 p-2.5 rounded-xl">
                    <Truck className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                    <span className="font-semibold">Nacional</span>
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