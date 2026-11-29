import { MapPin, Clock, Phone } from 'lucide-react';

const sucursales = [
  {
    nombre: 'Sucursal Central Managua',
    direccion: 'Managua, Nicaragua — Atención y retiro de paquetes',
    horario: 'Lun - Vie: 8:00 AM - 6:00 PM | Sáb: 8:00 AM - 2:00 PM',
    telefono: '+505 89078405',
  },
  {
    nombre: 'Bodega Internacional Miami (Casillero)',
    direccion: 'Miami, Florida, EE. UU. — Recepción de compras en línea',
    horario: 'Lun - Vie: 9:00 AM - 5:00 PM',
    telefono: '+505 89078405',
  },
];

export default function PuntosPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <MapPin className="w-8 h-8 text-blue-800" />
          Puntos de Recepción
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Conoce nuestras ubicaciones y horarios de atención de Connect Logística Global.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {sucursales.map((suc) => (
          <div
            key={suc.nombre}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3"
          >
            <h2 className="text-lg font-bold text-blue-950">{suc.nombre}</h2>
            <p className="text-sm text-slate-600 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>{suc.direccion}</span>
            </p>
            <p className="text-sm text-slate-600 flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>{suc.horario}</span>
            </p>
            <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{suc.telefono}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white">
        <iframe
          title="Mapa Managua - Connect Logística Global"
          src="https://www.openstreetmap.org/export/embed.html?bbox=-86.3200%2C12.0800%2C-86.2000%2C12.1600&layer=mapnik"
          className="w-full h-80 border-0"
          loading="lazy"
        />
      </div>
    </div>
  );
}
