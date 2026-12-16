'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export const NAV = [
  { href: '/gioco/', label: 'Il gioco' },
  { href: '/download/', label: 'Download' },
  { href: '/database/', label: 'Database' },
  { href: '/progetto/', label: 'Come è fatto' },
  { href: '/video/', label: 'Video' },
  { href: '/documento/', label: 'Documento' },
  { href: '/crediti/', label: 'Crediti' },
]

export function Eye({ className = 'h-6 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 24" className={className} aria-hidden="true">
      <g className="eye-blink">
        <path d="M2 12 C9 2 27 2 34 12 C27 22 9 22 2 12Z" fill="none" stroke="#e8dfca" strokeWidth="1.8" />
        <circle cx="18" cy="12" r="5.2" fill="#c4332a" />
        <circle cx="18" cy="12" r="2" fill="#0b0909" />
      </g>
    </svg>
  )
}

export function Header() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  if (path?.startsWith('/presenta')) return null
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Eye />
          <span className="font-display text-2xl tracking-wide text-bone">Project Lucid</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principale">
          {NAV.map((n) => {
            const on = path === n.href || path === n.href.slice(0, -1)
            return (
              <Link key={n.href} href={n.href} className={`rounded px-3 py-2 text-[0.95rem] transition ${on ? 'text-amber' : 'text-muted hover:text-bone'}`}>
                {n.label}
              </Link>
            )
          })}
          <Link href="/presenta/" className="btn btn-primary ml-2 !py-2 !min-h-0">Presenta</Link>
        </nav>
        <button className="lg:hidden btn btn-ghost !px-3" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? 'Chiudi' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line bg-bg lg:hidden" aria-label="Mobile">
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-2">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-line/60 py-3 text-lg text-bone">
                {n.label}
              </Link>
            ))}
            <Link href="/presenta/" onClick={() => setOpen(false)} className="py-3 text-lg text-amber">Modalità presentazione</Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  const path = usePathname()
  if (path?.startsWith('/presenta')) return null
  return (
    <footer className="mt-10 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3"><Eye /><span className="font-display text-2xl">Project Lucid</span></div>
          <p className="mt-3 text-sm text-muted">Horror psicologico in prima persona con webcam e microfono. Progetto scolastico di Informatica, classe 5G: progettare un database.</p>
        </div>
        <div>
          <div className="eyebrow mb-3">Sito</div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted">
            {NAV.map((n) => <li key={n.href}><Link className="hover:text-bone" href={n.href}>{n.label}</Link></li>)}
            <li><Link className="hover:text-bone" href="/presenta/">Presentazione</Link></li>
          </ul>
        </div>
        <div className="text-sm text-muted">
          <div className="eyebrow mb-3">Nota</div>
          <p>Il gioco contiene scene spaventose, buio e suoni improvvisi. Webcam e microfono sono facoltativi: nessuna immagine o audio viene salvato o inviato.</p>
        </div>
      </div>
    </footer>
  )
}
