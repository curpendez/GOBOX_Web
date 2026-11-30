// src/app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LogoCGL from '@/components/LogoCGL';
import { NOMBRE_AGENCIA } from '@/config/agencia';

export default function LoginPage() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const { iniciarSesion } = useAuth();
  const router = useRouter();

  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    iniciarSesion(nombre.trim() || 'Cliente CGL', email.trim());
    router.push('/rastreo');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <LogoCGL className="w-16 h-16 mx-auto" />
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
            <User className="w-6 h-6 text-blue-700" />
            Acceso Clientes
          </h1>
          <p className="text-xs text-slate-500">
            Inicia sesión opcionalmente en {NOMBRE_AGENCIA} para consultar tus paquetes asociados.
          </p>
        </div>

        <form onSubmit={manejarSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Carlos Peña"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@correo.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#071d54] hover:bg-blue-900 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            Ingresar a mi cuenta
          </button>
        </form>
      </div>
    </div>
  );
}
