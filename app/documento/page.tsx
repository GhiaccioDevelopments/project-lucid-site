import type { Metadata } from 'next'
import { PageHead, Section, Reveal } from '@/components/ui'
import { ER_PDF_URL, PROJECT_PDF_URL } from '@/lib/media'
import { withBase } from '@/lib/url'

export const metadata: Metadata = { title: 'Documento PDF', description: 'Il documento PDF di progetto di Project Lucid e lo schema E/R in PDF.' }

export default function Documento() {
  const has = PROJECT_PDF_URL.trim() !== ''
  const url = PROJECT_PDF_URL.startsWith('http') ? PROJECT_PDF_URL : withBase(PROJECT_PDF_URL)
  return (
    <>
      <PageHead eyebrow="Documento" title="Documento PDF" intro={<p>La spiegazione completa del progetto: diagramma E/R, entità e attributi, relazioni e cardinalità, schermate del gioco, strumenti e modo di lavorare.</p>} />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="card flex h-full flex-col p-6">
              <h2 className="text-4xl text-bone">Documento di progetto</h2>
              <ul className="mt-3 space-y-1 text-muted">
                <li>▸ Il diagramma E/R</li><li>▸ Entità e attributi</li><li>▸ Relazioni e cardinalità</li><li>▸ Schermate del gioco</li><li>▸ Come abbiamo lavorato e gli strumenti</li>
              </ul>
              <div className="mt-6">
                {has ? <a href={url} className="btn btn-primary" download>Scarica il PDF</a> : <span className="btn btn-disabled" aria-disabled="true" role="link">PDF in arrivo</span>}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card flex h-full flex-col p-6">
              <h2 className="text-4xl text-bone">Schema E/R</h2>
              <p className="mt-3 text-muted">Il diagramma E/R del database in formato PDF, già disponibile. Lo stesso schema, sempre aggiornato, è sulla pagina Database.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={withBase(ER_PDF_URL)} className="btn btn-primary" download>Scarica SCHEMA_ER.pdf</a>
                <a href="../database/#er" className="btn btn-ghost">Vedi online</a>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  )
}
