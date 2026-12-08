'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, User, Database } from 'lucide-react';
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
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="h-1 w-full bg-gradient-to-r from-[#071d54] via-[#071d54] to-red-600" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Marca */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <LogoCGL className="w-10 h-10 rounded-lg border border-slate-200" />
          <div className="leading-tight">
            <span className="font-serif font-bold text-base sm:text-lg tracking-[0.12em] uppercase text-[#071d54] block">
              {NOMBRE_AGENCIA}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 block">
              International Logistics
            </span>
          </div>
        </Link>

        {/* Navegación Escritorio */}
        <nav className="hidden xl:flex items-center gap-1 flex-wrap">
          {ENLACES_MENU.map((item) => {
            const activo = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-xl text-xs font-bold tracking-wide transition ${
                  activo
                    ? 'bg-[#071d54] text-white shadow-sm'
                    : 'text-[#071d54] hover:bg-blue-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {usuario?.rol === 'admin' && (
            <Link
              href="/admin"
              className={`ml-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                pathname === '/admin'
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Base de Datos</span>
            </Link>
          )}
        </nav>

        {/* Sesión Escritorio */}
        <div className="hidden xl:flex items-center gap-3 shrink-0">
          {usuario ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-[#071d54] leading-tight">
                  {usuario.nombre}
                </p>
                <p className="font-mono text-[11px] font-bold text-red-600 tracking-widest">
                  ID: {usuario.codigo_cliente}
                </p>
              </div>
              <button
                type="button"
                onClick={cerrarSesion}
                title="Cerrar sesión"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-[#071d54] hover:bg-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Ingresar</span>
            </Link>
          )}
        </div>

        {/* Botón Móvil / Tablet */}
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="xl:hidden p-2.5 rounded-xl border border-slate-300 text-[#071d54] hover:bg-slate-50 cursor-pointer"
          aria-label="Abrir menú"
        >
          {menuAbierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Menú Desplegable Móvil / Tablet */}
      {menuAbierto && (
        <div className="xl:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5 shadow-lg">
          {ENLACES_MENU.map((item) => {
            const activo = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuAbierto(false)}
                className={`block px-4 py-2.5 rounded-xl text-xs font-bold ${
                  activo
                    ? 'bg-[#071d54] text-white'
                    : 'text-[#071d54] hover:bg-blue-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {usuario?.rol === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMenuAbierto(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-red-50 text-red-700 border border-red-200"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Base de Datos (Admin)</span>
            </Link>
          )}

          <div className="pt-3 mt-2 border-t border-slate-100">
            {usuario ? (
              <div className="flex items-center justify-between px-2 py-1">
                <div>
                  <p className="text-xs font-bold text-[#071d54]">{usuario.nombre}</p>
                  <p className="font-mono text-[11px] font-bold text-red-600">
                    Código: {usuario.codigo_cliente}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    cerrarSesion();
                    setMenuAbierto(false);
                  }}
                  className="text-xs font-bold text-red-600 px-3 py-1.5 rounded-lg border border-red-200 cursor-pointer"
                >
                  Salir
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuAbierto(false)}
                className="block text-center bg-[#071d54] text-white text-xs font-bold py-2.5 rounded-xl"
              >
                Iniciar sesión / Crear cuenta
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
