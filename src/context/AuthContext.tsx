// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: 'cliente' | 'admin';
  codigo_cliente: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  registrarUsuario: (nombre: string, email: string, password: string) => Promise<string | null>;
  iniciarSesion: (email: string, password: string) => Promise<string | null>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargarPerfil = useCallback(async (userId: string, emailFallback: string) => {
    const { data, error } = await supabase
      .from('perfiles')
      .select('id, nombre, email, rol, codigo_cliente')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error leyendo perfil:', error.message);
    }

    if (data) {
      setUsuario({
        id: data.id,
        nombre: data.nombre,
        email: data.email,
        rol: data.rol === 'admin' ? 'admin' : 'cliente',
        codigo_cliente: data.codigo_cliente || '000AAA',
      });
    } else {
      setUsuario({
        id: userId,
        nombre: emailFallback.split('@')[0],
        email: emailFallback,
        rol: 'cliente',
        codigo_cliente: 'PENDIENTE',
      });
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session?.user) {
        cargarPerfil(session.user.id, session.user.email || '').finally(() => setCargando(false));
      } else {
        setCargando(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        if (session?.user) {
          cargarPerfil(session.user.id, session.user.email || '');
        } else {
          setUsuario(null);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [cargarPerfil]);

  const registrarUsuario = async (nombre: string, email: string, password: string): Promise<string | null> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { nombre: nombre.trim() } },
    });

    if (error) return error.message;

    if (data.user) {
      await supabase.from('perfiles').upsert(
        {
          id: data.user.id,
          nombre: nombre.trim(),
          email: email.trim().toLowerCase(),
          rol: 'cliente',
        },
        { onConflict: 'id' }
      );
      await cargarPerfil(data.user.id, data.user.email || '');
    }
    return null;
  };

  const iniciarSesion = async (email: string, password: string): Promise<string | null> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) return error.message;

    if (data.user) {
      await cargarPerfil(data.user.id, data.user.email || '');
    }
    return null;
  };

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, registrarUsuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}