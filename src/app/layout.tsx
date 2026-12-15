import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Continental — Temporizador y puntos',
  description:
    'Guía de turnos con temporizador y recuento automático de puntos para jugar al Continental con cartas reales.',
  manifest: '/manifest.json',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Continental', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: '#0c3b2e',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
