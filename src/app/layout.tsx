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
    'Connect Global Logistic (CGL) — Logística internacional, rastreo de paquetes y envíos aéreos y marítimos hacia Nicaragua.',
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
      <body className="min-h-screen flex flex-col bg-slate-50/70 text-[#071d54] antialiased selection:bg-[#071d54] selection:text-white">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-[#071d54] border-t-4 border-red-600 text-white py-10 px-6 mt-20">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <LogoCGL className="w-10 h-10 border border-white/25 rounded-lg" />
                <div>
                  <p className="font-bold uppercase tracking-[0.16em] text-white text-sm">
                    {NOMBRE_AGENCIA}
                  </p>
                  <p className="text-xs tracking-[0.12em] text-blue-200 uppercase mt-0.5 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
                    {ESLOGAN_AGENCIA}
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right space-y-1 text-xs tracking-wide text-blue-100">
                <p>
                  {INSTAGRAM_HANDLE} &nbsp;•&nbsp; {WHATSAPP_DISPLAY}
                </p>
                <p className="text-blue-300/75 text-[11px]">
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