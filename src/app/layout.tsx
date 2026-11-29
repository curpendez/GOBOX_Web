import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'GOBOX - Envío Express hasta la puerta de tu casa',
  description: 'Plataforma de paquetería, cotización y rastreo en tiempo real GOBOX',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Chatbot />
        </AuthProvider>
      </body>
    </html>
  );
}
