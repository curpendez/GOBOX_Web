'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Usuario {
  nombre: string;
  email: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  iniciarSesion: (nombre: string, email: string) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  iniciarSesion: () => {},
  cerrarSesion: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    const guardado = localStorage.getItem('clg_usuario');
    if (guardado) {
      try {
        setUsuario(JSON.parse(guardado));
      } catch {
        localStorage.removeItem('clg_usuario');
      }
    }
  }, []);

  const iniciarSesion = (nombre: string, email: string) => {
    const nuevo = { nombre, email };
    setUsuario(nuevo);
    localStorage.setItem('clg_usuario', JSON.stringify(nuevo));
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem('clg_usuario');
  };

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
