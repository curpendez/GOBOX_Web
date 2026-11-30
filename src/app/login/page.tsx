// src/app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LogoCGL from '@/components/LogoCGL';
import { NOMBRE_AGENCIA } from '@/config/agencia';

export default function LoginPage() {
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const { iniciarSesion, registrarUsuario } = useAuth();
  const router = useRouter();

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setEnviando(true);

    if (modo === 'registro') {
      if (!nombre.trim()) {
        setErrorMsg('Por favor ingresa tu nombre completo.');
        setEnviando(false);
        return;
      }
      const err = await registrarUsuario(nombre, email, password);
      if (err) {
        setErrorMsg(err);
        setEnviando(false);
        return;
      }
    } else {
      const err = await iniciarSesion(email, password);
      if (err) {
        setErrorMsg(err);
        setEnviando(false);
        return;
      }
    }

    setEnviando(false);
    router.push('/rastreo');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <LogoCGL className="w-16 h-16 mx-auto" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            {modo === 'login' ? 'Acceso Clientes' : 'Crear Cuenta CGL'}
          </h1>
          <p className="text-xs text-slate-500">
            Registra y consulta todos tus números de tracking en {NOMBRE_AGENCIA}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setModo('login');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              modo === 'login'
                ? 'bg-white text-[#071d54] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setModo('registro');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              modo === 'registro'
                ? 'bg-white text-[#071d54] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Crear Cuenta
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={manejarSubmit} className="space-y-4">
          {modo === 'registro' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Carlos Peña"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>
          )}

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

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full flex items-center justify-center gap-2 bg-[#071d54] hover:bg-blue-900 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            {modo === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>
              {enviando
                ? 'Procesando...'
                : modo === 'login'
                  ? 'Ingresar a mi cuenta'
                  : 'Registrarme y continuar'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}