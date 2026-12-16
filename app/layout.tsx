import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Header, Footer } from '@/components/Chrome'
import './globals.css'

const fell = localFont({
  src: '../public/fonts/IMFellEnglish-Regular.ttf',
  variable: '--font-fell',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Project Lucid | horror con webcam, microfono e database', template: '%s | Project Lucid' },
  description:
    'Project Lucid: horror psicologico in prima persona che usa la webcam per i tuoi occhi e il microfono per il tuo rumore. Progetto di Informatica 5G: database Supabase/PostgreSQL, schema E/R, download, guida e video.',
  applicationName: 'Project Lucid',
  openGraph: { title: 'Project Lucid', description: 'Non battere le palpebre.', type: 'website', locale: 'it_IT', images: [{ url: '/img/cover.webp' }] },
}
export const viewport: Viewport = { themeColor: '#0b0909', colorScheme: 'dark' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={fell.variable}>
      <body>
        <div className="vignette" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-blood focus:px-3 focus:py-2">Vai al contenuto</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

