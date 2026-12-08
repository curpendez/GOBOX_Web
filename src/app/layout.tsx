// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import AsistenteIA from '@/components/AsistenteIA';
import LogoCGL from '@/components/LogoCGL';
import { AuthProvider } from '@/context/AuthContext';
import {
  NOMBRE_AGENCIA,
  ESLOGAN_AGENCIA,
  INSTAGRAM_HANDLE,
  WHATSAPP_DISPLAY,
} from '@/config/agencia';

export const metadata: Metadata = {
  title: 'Connect Global Logistic | Tu conexión con el mundo',
  description:
    'Connect Global Logistic (CGL) — Tu conexión con el mundo. Rastreo de paquetes, cotización de envíos y puntos de recepción en Nicaragua.',
  icons: {
    icon: '/logo-cgl.png?v=3',
    shortcut: '/logo-cgl.png?v=3',
    apple: '/logo-cgl.png?v=3',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-[#071d54] text-blue-100 py-8 px-4 mt-16">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <LogoCGL className="w-9 h-9 border border-white/20" />
                <div>
                  <p className="font-bold text-white text-sm">
                    {NOMBRE_AGENCIA}
                  </p>
                  <p className="text-sky-300">
                    {ESLOGAN_AGENCIA} • Agencia de envíos
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right space-y-1 text-blue-200">
                <p>
                  Instagram: {INSTAGRAM_HANDLE} • WhatsApp: {WHATSAPP_DISPLAY}
                </p>
                <p className="text-blue-300/70">
                  © {new Date().getFullYear()} {NOMBRE_AGENCIA}. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </footer>
          <AsistenteIA />
        </AuthProvider>
      </body>
    </html>
  );
}