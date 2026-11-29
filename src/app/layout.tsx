// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';
import LogoCLG from '@/components/LogoCLG';
import { AuthProvider } from '@/context/AuthContext';
import { WHATSAPP_DISPLAY } from '@/config/agencia';

export const metadata: Metadata = {
  title: 'Connect Logística Global | Agencia de Envíos',
  description:
    'Tu conexión con el mundo. Rastreo de paquetes, cotización de envíos y puntos de recepción en Nicaragua.',
  icons: {
    icon: '/logo-clg.png',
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
          <footer className="bg-blue-950 text-blue-100 py-8 px-4 mt-16">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <LogoCLG className="w-9 h-9 border border-white/20" />
                <div>
                  <p className="font-bold text-white text-sm">
                    Connect Logística Global
                  </p>
                  <p className="text-blue-300">
                    Tu conexión con el mundo • Agencia de envíos
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right space-y-1 text-blue-200">
                <p>Instagram: @connectlogistica.ni • WhatsApp: {WHATSAPP_DISPLAY}</p>
                <p className="text-blue-400">
                  © {new Date().getFullYear()} Connect Logística Global. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </footer>
          <Chatbot />
        </AuthProvider>
      </body>
    </html>
  );
}
