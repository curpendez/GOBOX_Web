// src/components/Navbar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Home,
  Search,
  Calculator,
  MapPin,
  PhoneCall,
  User,
  LogOut,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LogoCLG from '@/components/LogoCLG';
import { WHATSAPP_DISPLAY, crearEnlaceWhatsApp } from '@/config/agencia';

export default function Navbar() {
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const pathname = usePathname();
  const { usuario, cerrarSesion } = useAuth();

  const enlaces = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/rastreo', label: 'Rastrear Paquete', icon: Search },
    { href: '/cotizar', label: 'Cotizar Envío', icon: Calculator },
    { href: '/puntos', label: 'Puntos de Recepción', icon: MapPin },
    { href: '/contacto', label: 'Contáctanos', icon: PhoneCall },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Izquierda: Botón Navegar + Marca Connect Logística Global */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerAbierto(true)}
              aria-label="Abrir menú de navegación"
              className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white text-sm font-bold px-3.5 py-2 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Menu className="w-4 h-4 text-sky-300" />
              <span>Navegar</span>
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <LogoCLG className="w-10 h-10 border border-blue-900/20" />
              <div className="leading-tight">
                <span className="block font-extrabold text-blue-950 text-base sm:text-lg tracking-tight group-hover:text-blue-700 transition">
                  Connect Logística Global
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                  Tu conexión con el mundo • @connectlogistica.ni
                </span>
              </div>
            </Link>
          </div>

          {/* Derecha: Acceso directo WhatsApp */}
          <div className="flex items-center gap-2">
            <a
              href={crearEnlaceWhatsApp('Hola Connect Logística Global, necesito información sobre un envío.')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden md:inline">{WHATSAPP_DISPLAY}</span>
              <span className="md:hidden">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Panel lateral desplegable izquierdo */}
      {drawerAbierto && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setDrawerAbierto(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
          />

          <aside className="relative w-72 max-w-[82vw] bg-white h-full shadow-2xl flex flex-col justify-between z-10">
            <div>
              {/* Cabecera del panel */}
              <div className="p-5 bg-gradient-to-br from-blue-950 to-blue-800 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <LogoCLG className="w-11 h-11 border-2 border-white/30" />
                  <div>
                    <p className="font-extrabold text-sm leading-tight">
                      Connect Logística Global
                    </p>
                    <p className="text-[11px] text-sky-200 mt-0.5">
                      Agencia de envíos
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerAbierto(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Lista de navegación */}
              <nav className="p-4 space-y-1.5">
                {enlaces.map((item) => {
                  const Icono = item.icon;
                  const activo = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerAbierto(false)}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition ${
                        activo
                          ? 'bg-blue-900 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-blue-50 hover:text-blue-900'
                      }`}
                    >
                      <Icono
                        className={`w-5 h-5 ${
                          activo ? 'text-sky-300' : 'text-blue-700'
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Pie del drawer: Acceso clientes + WhatsApp */}
            <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50">
              {usuario ? (
                <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {usuario.nombre}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {usuario.email}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      cerrarSesion();
                      setDrawerAbierto(false);
                    }}
                    title="Cerrar sesión"
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setDrawerAbierto(false)}
                  className="flex items-center justify-center gap-2 w-full bg-white hover:bg-blue-50 text-blue-900 border border-blue-200 font-bold text-xs py-2.5 rounded-xl transition"
                >
                  <User className="w-4 h-4" />
                  <span>Acceso Clientes (Opcional)</span>
                </Link>
              )}

              <a
                href={crearEnlaceWhatsApp('Hola Connect Logística Global, quisiera hacer una consulta.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp {WHATSAPP_DISPLAY}</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
