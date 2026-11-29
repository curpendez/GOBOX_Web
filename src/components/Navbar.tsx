'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Package,
  MapPin,
  Calculator,
  Search,
  User,
  LogOut,
  Home,
  Menu,
  X,
  HelpCircle,
  Phone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const pathname = usePathname();
  const { usuario, logout } = useAuth();

  const opcionesMenu = [
    {
      nombre: 'Bienvenida',
      href: '/',
      icono: Home,
      descripcion: 'Portada principal GOBOX',
    },
    {
      nombre: 'Mapa de Puntos de Recepción',
      href: '/puntos',
      icono: MapPin,
      descripcion: 'Sucursales y horarios de entrega',
    },
    {
      nombre: 'Cotización',
      href: '/cotizacion',
      icono: Calculator,
      descripcion: 'Calcula el costo de tu envío',
    },
    {
      nombre: 'Rastreo',
      href: '/rastreo',
      icono: Search,
      descripcion: 'Consulta tu guía en tiempo real',
    },
    {
      nombre: 'Contáctanos y Asistencia Virtual',
      href: '/contacto',
      icono: HelpCircle,
      descripcion: 'WhatsApp, correo y chat 24/7',
    },
    {
      nombre: 'Inicio de Sesión',
      href: '/login',
      icono: User,
      descripcion: 'Accede a tu historial de paquetes',
    },
  ];

  return (
    <>
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarAbierto(true)}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>Navegar</span>
            </button>

            <Link href="/" className="flex items-center gap-2 text-blue-900 font-extrabold text-xl tracking-tight">
              <Package className="w-7 h-7 text-orange-500" />
              <span>GOBOX</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {usuario ? (
              <div className="flex items-center gap-2 bg-blue-50 text-blue-900 px-3 py-1.5 rounded-full text-xs font-semibold">
                <span>Hola, {usuario.nombre}</span>
                <button
                  onClick={logout}
                  title="Cerrar sesión"
                  className="text-red-500 hover:text-red-700 ml-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <a
                href="https://wa.me/50589078405"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-2 rounded-full transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>+505 89078405</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {sidebarAbierto && (
        <div
          onClick={() => setSidebarAbierto(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-72 md:w-1/4 min-w-[270px] bg-white shadow-2xl border-r border-slate-200 z-50 transform transition-transform duration-300 ease-in-out flex flex-col justify-between ${
          sidebarAbierto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="p-5 bg-gradient-to-r from-blue-900 to-blue-800 text-white flex justify-between items-center">
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <Package className="w-6 h-6 text-orange-400" />
              <span>Menú GOBOX</span>
            </div>
            <button
              onClick={() => setSidebarAbierto(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white transition cursor-pointer"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-150px)]">
            {opcionesMenu.map((item) => {
              const Icono = item.icono;
              const activo = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarAbierto(false)}
                  className={`flex items-start gap-3 px-3.5 py-3 rounded-xl transition ${
                    activo
                      ? 'bg-orange-50 text-orange-700 border border-orange-200'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Icono className={`w-5 h-5 mt-0.5 shrink-0 ${activo ? 'text-orange-500' : 'text-slate-400'}`} />
                  <div>
                    <p className="text-sm font-bold leading-tight">{item.nombre}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.descripcion}</p>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50">
          {usuario ? (
            <button
              onClick={() => {
                logout();
                setSidebarAbierto(false);
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar sesión ({usuario.nombre})</span>
            </button>
          ) : (
            <a
              href="https://wa.me/50589078405"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
            >
              <Phone className="w-4 h-4" />
              <span>WhatsApp: +505 89078405</span>
            </a>
          )}
        </div>
      </aside>
    </>
  );
}
