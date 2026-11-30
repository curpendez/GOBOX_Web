// src/context/AuthContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface UsuarioPerfil {
  id: string;
  nombre: string;
  email: string;
  rol: 'cliente' | 'admin';
}

interface AuthContextType {
  usuario: UsuarioPerfil | null;
  cargando: boolean;
  registrarUsuario: (nombre: string, email: string, password: string) => Promise<string | null>;
  iniciarSesion: (email: string, password: string) => Promise<string | null>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  cargando: true,
  registrarUsuario: async () => null,
  iniciarSesion: async () => null,
  cerrarSesion: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioPerfil | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargarPerfil = async (userId: string, emailFallback: string) => {
    const { data } = await supabase
      .from('perfiles')
      .select('id, nombre, email, rol')
      .eq('id', userId)
      .single();

    if (data) {
      setUsuario({
        id: data.id,
        nombre: data.nombre,
        email: data.email,
        rol: data.rol === 'admin' ? 'admin' : 'cliente',
      });
    } else {
      setUsuario({
        id: userId,
        nombre: emailFallback.split('@')[0],
        email: emailFallback,
        rol: 'cliente',
      });
    }
  };

  useEffect(() => {
    localStorage.removeItem('cgl_usuario');

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        cargarPerfil(session.user.id, session.user.email || '').finally(() =>
          setCargando(false)
        );
      } else {
        setCargando(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        cargarPerfil(session.user.id, session.user.email || '');
      } else {
        setUsuario(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const registrarUsuario = async (
    nombre: string,
    email: string,
    password: string
  ): Promise<string | null> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          nombre: nombre.trim(),
        },
      },
    });

    if (error) return error.message;

    if (data.user) {
      await supabase.from('perfiles').upsert({
        id: data.user.id,
        nombre: nombre.trim(),
        email: email.trim().toLowerCase(),
        rol: 'cliente',
      });
      await cargarPerfil(data.user.id, email);
    }

    return null;
  };

  const iniciarSesion = async (
    email: string,
    password: string
  ): Promise<string | null> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) return 'Correo o contraseña incorrectos.';
    if (data.user) {
      await cargarPerfil(data.user.id, data.user.email || email);
    }
    return null;
  };

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, registrarUsuario, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);