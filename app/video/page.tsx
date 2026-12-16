import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead, Section, Reveal } from '@/components/ui'
import { TutorialPlayer, Trailer } from '@/components/Media'

export const metadata: Metadata = { title: 'Video tutorial', description: 'Video tutorial di Project Lucid: cosa fa il gioco, come si usa, come è fatto il diagramma E/R.' }

export default function Video() {
  return (
    <>
      <PageHead eyebrow="Video" title="Video tutorial" intro={<p>Da 3 a 5 minuti: che cosa fa il gioco, come si usa e come è fatto il diagramma E/R.</p>} />
      <Section>
        <Reveal><TutorialPlayer /></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['1. Cosa fa', 'Un horror in prima persona in cui webcam e microfono diventano comandi, con account e salvataggi su un database.'],
            ['2. Come si usa', 'Download, calibrazione della webcam, comandi, capitoli e menu Online.'],
            ['3. Il diagramma E/R', 'Entità, attributi, relazioni e cardinalità, fino alle tabelle PostgreSQL.'],
          ].map(([t, d]) => (
            <div key={t} className="card p-5"><h3 className="text-2xl text-amber">{t}</h3><p className="mt-1 text-[0.95rem] text-muted">{d}</p></div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/gioco/" className="btn btn-ghost">Guida ai comandi</Link>
          <Link href="/database/" className="btn btn-ghost">Schema E/R</Link>
        </div>
      </Section>
      <Section eyebrow="Intanto" title="Il trailer">
        <Reveal className="max-w-4xl"><Trailer /></Reveal>
      </Section>
    </>
  )
}
