import type { Metadata } from 'next'
import { PageHead, Section, Reveal, Callout } from '@/components/ui'
import { TIMELINE, TOOLS } from '@/lib/content'
import { SQL } from '@/lib/data'

export const metadata: Metadata = { title: 'Come è fatto e come abbiamo lavorato', description: 'Architettura, strumenti, fasi del lavoro, test e uso dell\'intelligenza artificiale in Project Lucid.' }

function Box({ t, items, tone = 'bone' }: { t: string; items: string[]; tone?: 'bone' | 'red' }) {
  return (
    <div className={`card p-5 ${tone === 'red' ? 'border-blood/50' : ''}`}>
      <h3 className="text-2xl text-amber">{t}</h3>
      <ul className="mt-2 space-y-1 text-[0.95rem] text-muted">{items.map((i) => <li key={i}>▸ {i}</li>)}</ul>
    </div>
  )
}

export default function Progetto() {
  return (
    <>
      <PageHead eyebrow="Come è fatto" title="Architettura e lavoro" intro={<p>Come sono collegate le parti del gioco, quali strumenti abbiamo usato, in che ordine abbiamo lavorato e che cosa ha fatto l&apos;intelligenza artificiale.</p>} />

      <Section eyebrow="Architettura" title="Il gioco parla con un database">
        <Reveal>
          <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <Box t="Client Unity (sul PC)" items={['Logica di gioco, creature e HorrorDirector', 'Webcam → MediaPipe → stato degli occhi', 'Microfono → livello di rumore', 'Salvataggi locali + coda online in memoria', 'Interfaccia in italiano e inglese']} />
            <div className="flex flex-col items-center justify-center gap-1 text-center text-sm text-amber">
              <div className="font-display text-3xl">HTTPS</div>
              <div className="hidden text-3xl lg:block">⇄</div>
              <div className="text-3xl lg:hidden">⇅</div>
              <div className="text-muted">API REST<br />JWT a scadenza</div>
            </div>
            <Box tone="red" t="Supabase (nel cloud)" items={['Auth (GoTrue): account e password con hash', 'PostgREST: API REST sulle funzioni', `PostgreSQL: ${SQL.tables.length} tabelle, RLS, funzioni RPC`, 'Migrazioni versionate e test pgTAP']} />
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Logica pura', 'Macchine a stati, modello di tensione, analisi audio e stima dell\'attenzione sono classi C# semplici, testabili senza scena.'],
            ['Moduli a senso unico', 'Il progetto è diviso in assembly (Assembly Definition): le dipendenze in una sola direzione le fa rispettare il compilatore. AI e webcam si incontrano solo tramite un\'interfaccia.'],
            ['Tutto opzionale', 'Se webcam, microfono o rete mancano il gioco resta completo. Il client non si blocca mai: se la rete cade i risultati restano in coda.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.07}><div className="card h-full p-5"><h3 className="text-2xl text-amber">{t}</h3><p className="mt-2 text-[0.95rem] text-muted">{d}</p></div></Reveal>
          ))}
        </div>
      </Section>

      <Section eyebrow="Intelligenza delle creature" title="Come ragiona THE WATCHER">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="card h-full p-6 prose-lucid">
              <p>THE WATCHER è una <strong>macchina a stati</strong>: Dormant, Stalking, Frozen, Investigating, Attack, Vanish. La regola chiave: si muove solo se il giocatore <strong>non lo sta guardando</strong> (nel campo visivo <em>e</em> con gli occhi aperti). Una piccola isteresi evita i falsi allarmi: blocco immediato, ripartenza dopo 0,15 s.</p>
              <p>Un <strong>HorrorDirector</strong> misura la tensione da 0 a 1 e alterna salita, picco e rilascio, così la paura ha un ritmo.</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card h-full p-6 prose-lucid">
              <p><strong>Webcam.</strong> Il volto è riconosciuto dal modello MediaPipe Face Landmarker; da qui il gioco ricava stati discreti (volto presente, occhi chiusi, zona dello schermo) e li filtra. Una webcam RGB non dà un punto preciso sullo schermo: è una scelta onesta, non un eye tracking professionale.</p>
              <p><strong>Microfono.</strong> Il livello è calcolato come RMS in dBFS; le soglie sono relative al rumore di fondo, quindi funzionano con microfoni diversi.</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section eyebrow="Strumenti" title="Che cosa abbiamo usato">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t, i) => (
            <Reveal key={t.n} delay={(i % 3) * 0.05}><div className="card card-hover h-full p-5"><h3 className="text-2xl text-bone">{t.n}</h3><p className="mt-1 text-[0.95rem] text-muted">{t.d}</p></div></Reveal>
          ))}
        </div>
      </Section>

      <Section eyebrow="Test" title="Come controlliamo che funzioni">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['2518', 'test EditMode in Unity, tutti verdi (6 dicembre)'],
            ['13', 'test PlayMode, tutti verdi (30 novembre)'],
            ['132', 'test pgTAP sul database reale: 66 + 37 + 29 (14 dicembre)'],
            ['3', 'file di test SQL: RLS e RPC, salvataggi cloud, modello E/R'],
          ].map(([n, d], i) => (
            <Reveal key={n} delay={i * 0.06}><div className="card h-full p-5 text-center"><div className="font-display text-6xl text-blood">{n}</div><p className="mt-1 text-sm text-muted">{d}</p></div></Reveal>
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-sm text-muted">Sono gli ultimi conteggi documentati nel registro del progetto; il numero dei test cresce a ogni modifica. I test automatici non sostituiscono le prove in gioco: alcune funzioni (per esempio l&apos;uso della webcam su volti reali e la build per Mac) non sono ancora state provate ovunque.</p>
      </Section>

      <Section eyebrow="Fasi del lavoro" title="Dal 26 novembre al 14 dicembre 2026">
        <ol className="relative ml-3 border-l border-line pl-8">
          {TIMELINE.map((t, i) => (
            <li key={t.d} className="relative pb-8 last:pb-0">
              <span className="absolute -left-[2.45rem] top-1.5 h-3 w-3 rounded-full bg-blood shadow-[0_0_10px_#c4332a]" />
              <Reveal delay={Math.min(i * 0.03, 0.2)}>
                <div className="text-sm font-bold uppercase tracking-widest text-amber">{t.d}</div>
                <h3 className="text-3xl text-bone">{t.t}</h3>
                <p className="mt-1 max-w-3xl text-muted">{t.x}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Trasparenza" title="L'uso dell'intelligenza artificiale">
        <Reveal>
          <Callout title="Chi ha fatto che cosa">
            <p><strong>Claude</strong> (assistente di intelligenza artificiale di Anthropic) ha aiutato nella parte di <strong>codice</strong>: C# di Unity, SQL e funzioni del database, test, strumenti di build e questo sito.</p>
            <p><strong>Entità, attributi e relazioni dello schema E/R li ha pensati lo studente</strong>, come richiesto dalla consegna, ed è lui a modificare il diagramma: questo sito lo legge dal file senza riscriverlo a mano.</p>
          </Callout>
        </Reveal>
      </Section>
    </>
  )
}

