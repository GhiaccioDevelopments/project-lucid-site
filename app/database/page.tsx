import type { Metadata } from 'next'
import { PageHead, Section, Reveal, Callout } from '@/components/ui'
import { ErDiagram } from '@/components/ErDiagram'
import { ER, SQL } from '@/lib/data'
import { ER_PDF_URL } from '@/lib/media'
import { withBase } from '@/lib/url'

export const metadata: Metadata = { title: 'Database', description: 'Il database di Project Lucid: diagramma E/R, entità e attributi, relazioni e cardinalità, tabelle PostgreSQL e sicurezza.' }

const WHY = [
  ['Account', 'Registrazione e accesso: email e password restano nel servizio di autenticazione, mai nelle nostre tabelle.'],
  ['Partite e checkpoint', 'Ogni partita ha difficoltà, durata, capitolo, finale e i checkpoint attraversati.'],
  ['Salvataggi nel cloud', 'Il salvataggio del giocatore viaggia su un account e si riprende da un altro PC.'],
  ['Trofei e collezionabili', 'Cataloghi dei trofei e degli oggetti da raccogliere, e che cosa ha ottenuto ogni giocatore.'],
  ['Classifica', 'Le partite completate entrano in classifica per difficoltà e tempo.'],
  ['Impostazioni', 'Le preferenze (come la lingua o l\'accessibilità) seguono il giocatore.'],
]

export default function Database() {
  const hasExtra = ER.extraCols.length > 0
  return (
    <>
      <PageHead
        eyebrow="Database"
        title="Il database di Project Lucid"
        intro={<p>Il progetto di Informatica chiedeva di partire da un&apos;idea e progettare un database con il diagramma E/R. L&apos;idea è un videogioco online: qui trovi lo schema, generato direttamente dal file del diagramma, e le tabelle reali che girano su PostgreSQL.</p>}
      />

      <Section eyebrow="Perché" title="A cosa serve il database nel gioco">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(([t, d], i) => (
            <Reveal key={t} delay={(i % 3) * 0.06}>
              <div className="card h-full p-5"><h3 className="text-2xl text-amber">{t}</h3><p className="mt-2 text-[0.95rem] text-muted">{d}</p></div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-muted">La parte online è facoltativa: senza server il menu Online mostra &quot;Modalità offline&quot; e il resto del gioco funziona normalmente.</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">Stato onesto: il database è online e verificato sul server reale (test pgTAP e prove con richieste REST: accesso, salvataggio nel cloud, classifica). Le schermate online e i salvataggi nel cloud dentro al gioco sono implementati ma non sono ancora stati provati in partita contro il server.</p>
      </Section>

      <Section id="er" eyebrow="Diagramma" title="Schema E/R" intro={<p>{ER.counts.entities} entità, {ER.counts.relationships} relazioni e {ER.counts.attributes} attributi. Il disegno è creato automaticamente dal file <code>project-lucid.erschema</code>: se lo schema cambia, cambia anche questa pagina.</p>}>
        <Reveal><ErDiagram /></Reveal>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={withBase(ER_PDF_URL)} className="btn btn-primary" download>Scarica lo schema E/R in PDF</a>
        </div>
        <p className="mt-2 text-sm text-muted">Il PDF è la versione disegnata a parte per la consegna; il diagramma qui sopra segue sempre il file più recente.</p>
        {ER.generalizations.length > 0 && (
          <div className="mt-2 text-sm text-muted">
            <p>Generalizzazioni (figlie → padre):</p>
            <ul className="list-disc pl-5">{ER.generalizations.map((g) => <li key={g}>{g}</li>)}</ul>
          </div>
        )}
      </Section>

      <Section id="entita" eyebrow="Entità e attributi" title="Che cosa memorizziamo" intro={<p>Ogni entità con i suoi attributi. La chiave identificativa è evidenziata.{hasExtra ? '' : ' Il file E/R non contiene tipi e obbligatorietà: li trovi nelle tabelle SQL più sotto.'}</p>}>
        <div className="grid gap-5 md:grid-cols-2">
          {ER.entities.map((e, i) => (
            <Reveal key={e.id} delay={(i % 2) * 0.06}>
              <div className="card h-full p-2">
                <div className="flex items-baseline justify-between px-3 pt-3">
                  <h3 className="text-3xl text-bone">{e.label}</h3>
                  <span className="text-sm text-muted">{e.attrs.length} attributi{e.isWeak ? ' · entità debole' : ''}</span>
                </div>
                <table className="tbl mt-2">
                  <thead><tr><th>Attributo</th><th>Chiave</th><th>Note</th>{ER.extraCols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {e.attrs.map((a) => (
                      <tr key={a.label}>
                        <td className={a.isKey ? 'font-bold text-amber' : ''}>{a.label}</td>
                        <td>{a.isKey ? 'identificatore' : ''}</td>
                        <td className="text-muted">{[a.multivalued && 'multivalore', a.composite && 'composto'].filter(Boolean).join(', ')}</td>
                        {ER.extraCols.map((c) => <td key={c}>{String((a as unknown as Record<string, unknown>)[c] ?? '')}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="relazioni" eyebrow="Relazioni" title="Relazioni e cardinalità" intro={<p>La cardinalità <code>(min,max)</code> dice a quante occorrenze della relazione partecipa un&apos;entità. <code>(0,N)</code>: da nessuna a molte. <code>(1,1)</code>: esattamente una.</p>}>
        <Reveal>
          <div className="card overflow-x-auto p-2">
            <table className="tbl">
              <thead><tr><th>Relazione</th><th>Collega</th><th>Cardinalità</th><th>Tipo</th><th>Attributi della relazione</th></tr></thead>
              <tbody>
                {ER.relationships.map((r) => (
                  <tr key={r.id}>
                    <td className="font-display text-2xl text-blood">{r.label}</td>
                    <td>{r.parts.map((p) => p.entity).join(' · ')}</td>
                    <td className="mono text-amber">{r.parts.map((p) => `${p.entity} ${p.card}`).join(' — ')}</td>
                    <td>{r.kind}</td>
                    <td className="text-muted">{r.attrs.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </Section>

      <Section id="tabelle" eyebrow="Dallo schema alle tabelle" title="Il modello logico in PostgreSQL" intro={<p>Il diagramma diventa tabelle con regole fisse: ogni entità è una tabella, la chiave identificativa diventa chiave primaria, una relazione 1:N diventa una chiave esterna e una relazione N:M diventa una tabella ponte con la chiave composta dalle due chiavi. Queste sono le {SQL.tables.length} tabelle lette dalla migrazione SQL applicata al server.</p>}>
        <div className="grid gap-4 md:grid-cols-2">
          {SQL.tables.map((t) => (
            <Reveal key={t.name}>
              <details className="card group p-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3">
                  <span className="mono text-xl text-bone">{t.name}</span>
                  <span className="text-sm text-muted">{t.columns.length} colonne · <span className="text-amber group-open:hidden">apri</span><span className="hidden text-amber group-open:inline">chiudi</span></span>
                </summary>
                {t.comment && <p className="px-3 pb-2 text-sm text-muted">{t.comment}</p>}
                <div className="overflow-x-auto">
                  <table className="tbl">
                    <thead><tr><th>Colonna</th><th>Tipo</th><th>Vincoli</th></tr></thead>
                    <tbody>
                      {t.columns.map((c) => (
                        <tr key={c.name}>
                          <td className={`mono ${c.pk ? 'font-bold text-amber' : ''}`}>{c.name}</td>
                          <td className="mono text-muted">{c.type}</td>
                          <td className="text-xs text-muted">
                            {[c.pk && 'PK', c.fk && `FK → ${c.fk}`, c.unique && !c.pk && 'unico', c.notNull && !c.pk ? 'obbligatorio' : !c.pk ? 'opzionale' : ''].filter(Boolean).join(' · ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="sicurezza" eyebrow="Sicurezza" title="Chi può fare cosa, spiegato semplice">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Ogni tabella ha una porta', `La Row Level Security (RLS) di PostgreSQL è attiva su ${SQL.tables.filter((t) => t.hasRls).length} tabelle su ${SQL.tables.length}. È una regola applicata a ogni riga: un giocatore vede soltanto le proprie partite, i propri salvataggi e i propri trofei. Le policy sono ${SQL.policies}. GIOCA è una relazione N:M (tabella ponte gioca): nello schema una partita può avere più giocatori, anche se il gioco oggi è single player; la proprietà di una partita si verifica con una riga in gioca.`],
            ['Il client non scrive', `Il gioco non può inserire righe direttamente. Le scritture passano da ${SQL.rpcs.length} funzioni sul server (RPC) che controllano tutto prima di salvare: ${SQL.rpcs.slice(0, 5).map((r) => r.name).join(', ')}…`],
            ['Il server non si fida', 'Il tempo di una partita lo misura il server, non il gioco. I checkpoint devono arrivare in ordine e con tempi plausibili, e una partita si chiude una volta sola. Così la classifica è difficile da falsificare (non impossibile: un client sul PC dell\'utente non è mai sicuro al 100%).'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.07}><div className="card h-full p-5"><h3 className="text-2xl text-amber">{t}</h3><p className="mt-2 text-[0.95rem] text-muted">{d}</p></div></Reveal>
          ))}
        </div>
        <Reveal className="mt-5">
          <Callout title="Password e chiavi">
            <p>La password non è mai in chiaro e non è nelle nostre tabelle: la gestisce Supabase Auth con un hash. Nel gioco c&apos;è soltanto la chiave pubblica del progetto, che dà solo il ruolo anonimo; la chiave segreta non è mai nel client e il codice la rifiuta. Le regole sono verificate con test pgTAP eseguiti sul server reale il 14 dicembre: 66/66, 37/37 e 29/29; sul database live dopo GIOCA N:M 68 + 37 + 36 = 141 test verdi.</p>
          </Callout>
        </Reveal>
      </Section>
    </>
  )
}
