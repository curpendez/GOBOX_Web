'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, User, Database, Hash } from 'lucide-react';
import LogoCGL from '@/components/LogoCGL';
import { useAuth } from '@/context/AuthContext';
import { NOMBRE_AGENCIA } from '@/config/agencia';

const ENLACES_MENU = [
  { href: '/', label: 'Inicio' },
  { href: '/rastreo', label: 'Rastreo' },
  { href: '/registrar-pedidos', label: 'Registrar paquete' },
  { href: '/mis-pedidos', label: 'Mis Pedidos' },
  { href: '/cotizar', label: 'Cotizar' },
  { href: '/novedades', label: 'Novedades' },
  { href: '/puntos', label: 'Puntos' },
  { href: '/contacto', label: 'Contacto' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { usuario, cerrarSesion } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-[#071d54] via-[#071d54] to-red-600" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 relative flex items-center justify-between">
          {/* Botón Hamburguesa + "Navegar" siempre en esquina superior izquierda */}
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            className="inline-flex items-center gap-2.5 bg-[#071d54] hover:bg-red-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-[0.14em] transition-colors shadow-sm cursor-pointer z-10"
            aria-label="Abrir menú de navegación"
          >
            <Menu className="w-4 h-4" />
            <span>Navegar</span>
          </button>

          {/* Marca centrada */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3 shrink-0"
          >
            <LogoCGL className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-slate-200" />
            <div className="leading-tight hidden sm:block">
              <span className="font-serif font-bold text-base md:text-lg tracking-[0.12em] uppercase text-[#071d54] block">
                {NOMBRE_AGENCIA}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 block">
                International Logistics
              </span>
            </div>
          </Link>

          {/* Espacio equilibrado a la derecha sin opciones ni botones */}
          <div className="w-24 sm:w-28" aria-hidden="true" />
        </div>
      </header>

      {/* Fondo oscuro al abrir el menú */}
      {menuAbierto && (
        <div
          onClick={() => setMenuAbierto(false)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Cajón Lateral Izquierdo con todas las opciones integradas */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white border-r border-slate-200 shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out ${
          menuAbierto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Cabecera del Cajón */}
        <div className="overflow-y-auto flex-1">
          <div className="bg-[#071d54] border-b-2 border-red-600 text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LogoCGL className="w-9 h-9 rounded-lg border border-white/25" />
              <div>
                <p className="font-serif text-sm font-bold uppercase tracking-[0.12em]">
                  {NOMBRE_AGENCIA}
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-blue-200">
                  Menú Principal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMenuAbierto(false)}
              className="text-blue-200 hover:text-white p-1.5 rounded-lg cursor-pointer"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Enlaces de Navegación */}
          <nav className="p-4 space-y-1.5">
            {ENLACES_MENU.map((item) => {
              const activo = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuAbierto(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold tracking-wide transition ${
                    activo
                      ? 'bg-[#071d54] text-white shadow-sm'
                      : 'text-[#071d54] hover:bg-blue-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {activo && <span className="w-2 h-2 rounded-full bg-red-500" />}
                </Link>
              );
            })}

            {usuario?.rol === 'admin' && (
              <Link
                href="/admin"
                onClick={() => setMenuAbierto(false)}
                className={`mt-2 flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-extrabold border transition ${
                  pathname === '/admin'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>Base de Datos (Admin)</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Sección de Cuenta / Ingresar integrada al final del menú */}
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          {usuario ? (
            <div className="space-y-3">
              <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs font-extrabold text-[#071d54] truncate">
                  {usuario.nombre}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{usuario.email}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 bg-[#071d54] text-white px-2.5 py-1 rounded-lg">
                  <Hash className="w-3 h-3 text-red-400" />
                  <span className="font-mono text-xs font-bold tracking-widest">
                    {usuario.codigo_cliente}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  cerrarSesion();
                  setMenuAbierto(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-white hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuAbierto(false)}
              className="w-full flex items-center justify-center gap-2 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold py-3 rounded-xl transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Ingresar / Crear cuenta</span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
