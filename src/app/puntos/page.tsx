'use client';

import { useState } from 'react';
import { MapPin, Clock, Phone, Navigation } from 'lucide-react';

const PUNTOS_RECEPCION = [
  {
    id: 1,
    nombre: 'Sucursal Central GOBOX - Carretera a Masaya',
    direccion: 'Km 4.5 Carretera a Masaya, Plaza Central, Módulo 12',
    horario: 'Lun - Vie: 8:00 AM - 6:00 PM | Sáb: 8:00 AM - 2:00 PM',
    telefono: '+505 89078405',
    mapaEmbed: 'https://www.openstreetmap.org/export/embed.html?bbox=-86.275%2C12.110%2C-86.255%2C12.125&layer=mapnik&marker=12.1175%2C-86.265',
  },
  {
    id: 2,
    nombre: 'Punto Express GOBOX - Bello Horizonte',
    direccion: 'Rotonda Bello Horizonte 2 cuadras al sur, Local 4',
    horario: 'Lun - Vie: 8:30 AM - 5:30 PM | Sáb: 9:00 AM - 1:00 PM',
    telefono: '+505 89078405',
    mapaEmbed: 'https://www.openstreetmap.org/export/embed.html?bbox=-86.245%2C12.135%2C-86.225%2C12.150&layer=mapnik&marker=12.1425%2C-86.235',
  },
  {
    id: 3,
    nombre: 'Centro Logístico GOBOX - León',
    direccion: 'Parque Central 3 cuadras al oeste, León',
    horario: 'Lun - Vie: 8:00 AM - 5:00 PM | Sáb: 8:00 AM - 12:00 PM',
    telefono: '+505 89078405',
    mapaEmbed: 'https://www.openstreetmap.org/export/embed.html?bbox=-86.890%2C12.428%2C-86.870%2C12.442&layer=mapnik&marker=12.435%2C-86.880',
  },
];

export default function PuntosRecepcionPage() {
  const [puntoSeleccionado, setPuntoSeleccionado] = useState(PUNTOS_RECEPCION[0]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <MapPin className="w-8 h-8 text-orange-500" />
          Mapa de Puntos de Recepción
        </h1>
        <p className="text-slate-600 mt-1">
          Selecciona una sucursal GOBOX para visualizar su ubicación exacta, horarios y contacto.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {PUNTOS_RECEPCION.map((punto) => {
            const activo = punto.id === puntoSeleccionado.id;
            return (
              <div
                key={punto.id}
                onClick={() => setPuntoSeleccionado(punto)}
                className={`p-5 rounded-2xl border transition cursor-pointer ${
                  activo
                    ? 'bg-orange-50 border-orange-500 shadow-md'
                    : 'bg-white border-slate-200 hover:border-orange-300'
                }`}
              >
                <h3 className="font-bold text-slate-900">{punto.nombre}</h3>
                <p className="text-xs text-slate-600 mt-1.5 flex items-start gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                  <span>{punto.direccion}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1.5 flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{punto.horario}</span>
                </p>
                <p className="text-xs font-semibold text-blue-900 mt-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{punto.telefono}</span>
                </p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 bg-blue-900 text-white flex justify-between items-center">
            <div>
              <p className="text-xs text-blue-200">Ubicación seleccionada</p>
              <h2 className="font-bold text-sm sm:text-base">{puntoSeleccionado.nombre}</h2>
            </div>
            <span className="bg-emerald-400 text-slate-950 text-xs font-bold px-3 py-1 rounded-full">
              Abierto
            </span>
          </div>
          <iframe
            src={puntoSeleccionado.mapaEmbed}
            className="w-full h-96 lg:h-full min-h-[400px] border-0"
            loading="lazy"
            title={puntoSeleccionado.nombre}
          />
        </div>
      </div>
    </div>
  );
}
