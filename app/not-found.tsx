import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <h1 className="flicker text-7xl">404</h1>
      <p className="mt-4 text-xl text-muted">Questa stanza non esiste. Forse è meglio non cercarla al buio.</p>
      <Link href="/" className="btn btn-primary mt-8">Torna all&apos;ingresso</Link>
    </div>
  )
}
