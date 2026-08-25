import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Núcleo Converter | Electrónica Digital',
  description: 'Motor manual de conversión de bases numéricas y simulación de ALU para arquitectura digital.',
  generator: 'CUL · Ingeniería de Sistemas',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#202a33',
  userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="bg-background">
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
