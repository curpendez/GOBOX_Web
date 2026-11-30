// src/components/SeccionNovedades.tsx
import Link from 'next/link';
import { Megaphone, Tag, Calendar, ArrowRight, Sparkles } from 'lucide-react';
import { NOVEDADES_AGENCIA, NovedadItem } from '@/config/novedades';
import { NOMBRE_AGENCIA } from '@/config/agencia';

const estilosCategoria: Record<NovedadItem['categoria'], string> = {
  Oferta: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Descuento: 'bg-sky-100 text-blue-900 border-sky-200',
  Aviso: 'bg-amber-100 text-amber-900 border-amber-200',
  Noticia: 'bg-blue-100 text-blue-900 border-blue-200',
};

export default function SeccionNovedades() {
  return (
    <section className="max-w-6xl mx-auto px-4 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Megaphone className="w-7 h-7 sm:w-8 sm:h-8 text-blue-700" />
            <span>Novedades y Ofertas</span>
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Entérate de nuestros descuentos, promociones especiales, salidas y noticias de {NOMBRE_AGENCIA}.
          </p>
        </div>

        <Link
          href="/cotizar"
          className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-blue-900 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <span>Cotizar envío ahora</span>
          <ArrowRight className="w-4 h-4 text-sky-400" />
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {NOVEDADES_AGENCIA.map((item) => (
          <article
            key={item.id}
            className={`bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-between space-y-4 ${
              item.destacada
                ? 'border-blue-300 ring-2 ring-blue-900/10 md:col-span-2'
                : 'border-slate-200'
            }`}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                    estilosCategoria[item.categoria]
                  }`}
                >
                  {item.destacada ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : (
                    <Tag className="w-3.5 h-3.5" />
                  )}
                  <span>{item.categoria}</span>
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{item.fecha}</span>
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                {item.titulo}
              </h3>

              <p className="text-sm font-semibold text-blue-800">
                {item.resumen}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed">
                {item.detalle}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Link
                href="/cotizar"
                className="text-xs font-bold text-blue-800 hover:text-blue-600 inline-flex items-center gap-1"
              >
                <span>Aprovechar en el cotizador</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/contacto"
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Consultar detalles
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
