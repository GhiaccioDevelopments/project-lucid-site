import type { Metadata } from 'next'
import { PageHead, Section, Reveal, Callout } from '@/components/ui'
import { CREDIT_CC0, CREDIT_CC_BY, CREDIT_FONTS, CREDIT_LIBS, CREDIT_STORE } from '@/lib/content'

export const metadata: Metadata = { title: 'Crediti', description: 'Crediti e licenze di Project Lucid: musica, suoni, modelli 3D, font e librerie.' }

export default function Crediti() {
  return (
    <>
      <PageHead eyebrow="Crediti" title="Crediti e licenze" intro={<p>Project Lucid usa lavoro di altre persone. Qui trovi chi, che cosa e con quale licenza. Le voci CC BY richiedono l&apos;attribuzione e sono elencate per prime.</p>} />

      <Section eyebrow="Attribuzione obbligatoria" title="Creative Commons Attribution (CC BY)">
        <Reveal>
          <div className="card overflow-x-auto p-2">
            <table className="tbl">
              <thead><tr><th>Opera</th><th>Autore</th><th>Licenza</th></tr></thead>
              <tbody>
                {CREDIT_CC_BY.map((c) => (
                  <tr key={c.w}>
                    <td><a href={c.u} target="_blank" rel="noreferrer" className="underline decoration-line hover:text-amber">{c.w}</a></td>
                    <td>{c.a}</td><td className="whitespace-nowrap text-muted">{c.l}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">CC BY 3.0: creativecommons.org/licenses/by/3.0 · CC BY 4.0: creativecommons.org/licenses/by/4.0. I modelli 3D sono stati convertiti in FBX e i materiali ricreati in Unity.</p>
        </Reveal>
      </Section>

      <Section eyebrow="Dominio pubblico" title="Suoni e texture CC0">
        <div className="grid gap-4 md:grid-cols-2">
          {CREDIT_CC0.map((c) => (
            <Reveal key={c.g}><div className="card h-full p-5"><h3 className="text-2xl text-amber">{c.g}</h3><p className="mt-2 text-sm text-muted">{c.t}</p></div></Reveal>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">Il credito per i contenuti CC0 non è obbligatorio, ma lo diamo volentieri.</p>
      </Section>

      <Section eyebrow="Asset Store" title="Pacchetti acquistati o scaricati dall'Unity Asset Store">
        <Reveal>
          <div className="card overflow-x-auto p-2">
            <table className="tbl">
              <thead><tr><th>Pacchetto</th><th>Uso</th></tr></thead>
              <tbody>{CREDIT_STORE.map((c) => <tr key={c.a}><td>{c.a}</td><td className="text-muted">{c.n}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="mt-4"><Callout tone="warn" title="Licenza">
            <p>Licenza standard dell&apos;Unity Asset Store (EULA): gli asset non sono ridistribuibili fuori dal gioco compilato. Per alcuni pacchetti (Scary Evil, Free Horror Ambience 2) la licenza esatta è ancora da confermare sulla pagina dello store.</p>
          </Callout></div>
        </Reveal>
      </Section>

      <Section eyebrow="Tipografia" title="Font">
        <Reveal>
          <div className="card overflow-x-auto p-2">
            <table className="tbl">
              <thead><tr><th>Font</th><th>Autore</th><th>Licenza</th><th>Uso</th></tr></thead>
              <tbody>{CREDIT_FONTS.map((c) => <tr key={c.f}><td className="font-display text-xl">{c.f}</td><td>{c.a}</td><td className="whitespace-nowrap text-muted">{c.l}</td><td className="text-muted">{c.n}</td></tr>)}</tbody>
            </table>
          </div>
        </Reveal>
      </Section>

      <Section eyebrow="Software" title="Librerie e servizi">
        <Reveal><ul className="grid gap-3 md:grid-cols-2">{CREDIT_LIBS.map((l) => <li key={l} className="card p-4 text-muted">▸ {l}</li>)}</ul></Reveal>
        <p className="mt-6 text-muted">Le creature, i livelli, la storia, il codice, i suoni sintetizzati e il database sono stati realizzati nel progetto. Nel gioco non ci sono voci parlate.</p>
      </Section>
    </>
  )
}
