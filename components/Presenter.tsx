'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ErDiagram } from '@/components/ErDiagram'
import { ER, SQL } from '@/lib/data'
import { withBase } from '@/lib/url'

type Slide = { title: string; notes: string; body: ReactNode; bg?: string }

const Li = ({ children }: { children: ReactNode }) => (
  <li className="flex gap-[0.6em]"><span className="text-blood">▸</span><span>{children}</span></li>
)
const Tile = ({ t, children }: { t: string; children?: ReactNode }) => (
  <div className="rounded border border-line bg-surface/80 p-[0.8em]">
    <div className="font-display text-[1.25em] text-amber">{t}</div>
    {children && <div className="mt-[0.2em] text-[0.8em] text-muted">{children}</div>}
  </div>
)

function slides(): Slide[] {
  const ottiene = SQL.tables.find((t) => t.name === 'ottiene') || SQL.tables[0]
  return [
    {
      title: '',
      bg: '/img/corridoio-blu.webp',
      notes: 'Mi presento e dico il tema: ho scelto il videogioco online. Il gioco è un horror che usa webcam e microfono, e ha un database per account, partite e salvataggi.',
      body: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <h1 className="flicker text-[5.5em] leading-none text-bone">Project Lucid</h1>
          <p className="mt-[0.4em] font-display text-[2em] text-blood">Non battere le palpebre.</p>
          <p className="mt-[1.2em] text-[1.1em] text-muted">Informatica 5G · Progettare un database</p>
        </div>
      ),
    },
    {
      title: 'Il gioco',
      bg: '/img/watcher.webp',
      notes: 'Tre frasi: horror in prima persona nel Saint Catherine Hospital; la webcam stima gli occhi aperti o chiusi, il microfono il rumore; THE WATCHER si muove solo quando non lo guardi. Poi dico che senza webcam si gioca lo stesso.',
      body: (
        <ul className="space-y-[0.7em] text-[1.35em]">
          <Li>Horror psicologico in prima persona, fatto con <strong>Unity</strong>.</Li>
          <Li>La <strong>webcam</strong> stima i tuoi occhi, il <strong>microfono</strong> ascolta il rumore.</Li>
          <Li><strong>THE WATCHER</strong> si muove solo quando non lo guardi.</Li>
          <Li>6 capitoli, 4 finali, salvataggi nel cloud.</Li>
        </ul>
      ),
    },
    {
      title: 'Perché serve un database',
      notes: 'Il gioco funziona anche offline, ma per account, classifica e salvataggi nel cloud serve un database relazionale. Elenco rapido delle sei funzioni.',
      body: (
        <div className="grid grid-cols-3 gap-[0.8em]">
          {['Account', 'Partite e checkpoint', 'Salvataggi nel cloud', 'Trofei e collezionabili', 'Classifica', 'Impostazioni'].map((t) => <Tile key={t} t={t} />)}
        </div>
      ),
    },
    {
      title: 'Diagramma E/R',
      notes: `Schema E/R: ${ER.counts.entities} entità, ${ER.counts.relationships} relazioni, ${ER.counts.attributes} attributi. Parto da USER al centro e seguo i rami. Il rettangolo è l'entità, il rombo la relazione, i numeri sui rami sono le cardinalità.`,
      body: <ErDiagram fit />,
    },
    {
      title: 'Entità e attributi',
      notes: 'Ogni entità con il numero di attributi e la chiave. Scelgo due o tre esempi (USER, PARTITA, TROFEO) e spiego perché quegli attributi.',
      body: (
        <div className="grid grid-cols-4 gap-[0.7em]">
          {ER.entities.map((e) => (
            <Tile key={e.id} t={e.label}>
              {e.attrs.length} attributi<br />chiave: <span className="text-amber">{e.attrs.filter((a) => a.isKey).map((a) => a.label).join(', ') || '—'}</span>
            </Tile>
          ))}
        </div>
      ),
    },
    {
      title: 'Relazioni e cardinalità',
      notes: 'Le relazioni N:M diventano tabelle ponte. Spiego (0,N) e (1,1) con un esempio: un utente gioca molte partite e, nello schema, una partita può avere più giocatori (GIOCA è N:M, con la tabella ponte gioca), anche se il gioco oggi è single player.',
      body: (
        <table className="w-full text-[0.95em]">
          <thead><tr className="text-left text-[0.7em] uppercase tracking-widest text-muted"><th className="pb-2">Relazione</th><th>Cardinalità</th><th>Tipo</th></tr></thead>
          <tbody>
            {ER.relationships.map((r) => (
              <tr key={r.id} className="border-t border-line">
                <td className="py-[0.35em] font-display text-[1.2em] text-blood">{r.label}</td>
                <td className="mono text-[0.8em] text-amber">{r.parts.map((p) => `${p.entity} ${p.card}`).join('  —  ')}</td>
                <td className="text-[0.85em]">{r.kind.split(' (')[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      title: 'Dallo schema alle tabelle',
      notes: 'Regole di traduzione: entità → tabella, identificatore → chiave primaria, 1:N → chiave esterna, N:M → tabella ponte con chiave composta. Esempio con la tabella ottiene.',
      body: (
        <div className="grid grid-cols-2 gap-[1.2em]">
          <ul className="space-y-[0.5em] text-[1.05em]">
            <Li>Entità → <strong>tabella</strong></Li>
            <Li>Identificatore → <strong>chiave primaria</strong></Li>
            <Li>Relazione 1:N → <strong>chiave esterna</strong></Li>
            <Li>Relazione N:M → <strong>tabella ponte</strong></Li>
            <Li>{SQL.tables.length} tabelle su PostgreSQL</Li>
          </ul>
          <div className="rounded border border-line bg-black/40 p-[0.8em]">
            <div className="mono text-[1em] text-amber">{ottiene.name}</div>
            {ottiene.columns.map((c) => (
              <div key={c.name} className="mono mt-[0.2em] flex justify-between text-[0.8em]">
                <span className={c.pk ? 'text-amber' : ''}>{c.name}</span>
                <span className="text-muted">{c.type} {c.pk ? 'PK' : ''} {c.fk ? `→ ${c.fk}` : ''}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Sicurezza',
      notes: 'RLS: ogni giocatore vede solo le proprie righe. Il client non scrive direttamente: passa da funzioni sul server. Il tempo lo misura il server. La password è gestita da Supabase Auth con un hash.',
      body: (
        <div className="grid grid-cols-3 gap-[0.9em]">
          <Tile t="RLS su ogni tabella">Un giocatore vede solo le proprie partite (tramite gioca), i propri salvataggi, i propri trofei.</Tile>
          <Tile t="Scritture via RPC">{SQL.rpcs.length} funzioni sul server controllano i dati prima di salvarli.</Tile>
          <Tile t="Il server misura">Durata e checkpoint sono controllati dal server: classifica difficile da falsificare.</Tile>
        </div>
      ),
    },
    {
      title: 'Client e server',
      notes: 'Il client Unity parla in HTTPS con Supabase: Auth per gli account, PostgREST per le API, PostgreSQL per i dati. Non abbiamo scritto un server nostro. Se la rete cade il gioco continua offline.',
      body: (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-[1em]">
          <Tile t="Client Unity">Logica di gioco, webcam, microfono, salvataggi locali</Tile>
          <div className="text-center text-[1em] text-amber">HTTPS<br />REST + JWT<br /><span className="text-[2em]">⇄</span></div>
          <Tile t="Supabase">Auth · PostgREST · PostgreSQL ({SQL.tables.length} tabelle)</Tile>
        </div>
      ),
    },
    {
      title: 'Webcam e microfono',
      notes: 'THE WATCHER è una macchina a stati. Webcam: MediaPipe ricava stati discreti, non un punto sullo schermo. Microfono: RMS in dBFS con soglie relative al fondo. Privacy: niente viene salvato.',
      body: (
        <ul className="space-y-[0.6em] text-[1.2em]">
          <Li><strong>THE WATCHER</strong>: macchina a stati, si muove se non lo guardi.</Li>
          <Li><strong>Webcam</strong>: MediaPipe Face Landmarker → occhi aperti o chiusi (stime, non eye tracking professionale).</Li>
          <Li><strong>Microfono</strong>: livello di rumore, soglie relative al fondo.</Li>
          <Li><strong>Privacy</strong>: nulla viene salvato o inviato.</Li>
        </ul>
      ),
    },
    {
      title: 'Strumenti, lavoro e IA',
      notes: 'Strumenti principali. Il lavoro dal 26 novembre al 14 dicembre. Dichiaro che Claude ha aiutato sul codice, mentre entità e attributi li ho pensati io.',
      body: (
        <div className="grid grid-cols-2 gap-[1em]">
          <ul className="space-y-[0.4em] text-[1em]">
            <Li>Unity 6, C#, URP</Li>
            <Li>MediaPipe (volto)</Li>
            <Li>Supabase, PostgreSQL, pgTAP</Li>
            <Li>Git · Blender · ffmpeg</Li>
            <Li>2518 test EditMode verdi</Li>
            <Li>Lavoro: 26 nov – 14 dic 2026</Li>
          </ul>
          <div className="rounded border border-blood/60 bg-surface/80 p-[0.9em] text-[0.95em]">
            <div className="font-display text-[1.3em] text-amber">Uso dell&apos;IA</div>
            <p className="mt-[0.3em] text-muted">Claude ha aiutato sul <strong className="text-bone">codice</strong> (C#, SQL, test, sito). <strong className="text-bone">Entità e attributi li ho pensati io.</strong></p>
          </div>
        </div>
      ),
    },
    {
      title: 'Limiti e prossimi passi',
      notes: 'Dichiaro i limiti onestamente: la build per Mac non è stata provata su un Mac reale, i requisiti minimi non sono misurati, la webcam dà stime, e un client sul PC dell\'utente non può avere un anti-cheat perfetto. Poi domande.',
      body: (
        <ul className="space-y-[0.6em] text-[1.2em]">
          <Li>Build per <strong>Mac</strong> mai provata su un Mac reale.</Li>
          <Li>Requisiti minimi di CPU, RAM, GPU <strong>non ancora misurati</strong>.</Li>
          <Li>Lo sguardo è una <strong>stima</strong> a stati discreti.</Li>
          <Li>Nessun anti-cheat perfetto su un client sul PC dell&apos;utente.</Li>
        </ul>
      ),
    },
    {
      title: '',
      bg: '/img/titolo.webp',
      notes: 'Ringrazio e apro alle domande. Posso mostrare il diagramma, le tabelle o il gioco.',
      body: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <h2 className="text-[4.5em] leading-none text-bone">Domande?</h2>
          <p className="mt-[0.6em] text-[1.2em] text-muted">Grazie per l&apos;attenzione.</p>
        </div>
      ),
    },
  ]
}

export function Presenter() {
  const [list] = useState(slides)
  const [i, setI] = useState(0)
  const [notes, setNotes] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const touch = useRef<number | null>(null)

  const go = useCallback((n: number) => setI(Math.min(list.length - 1, Math.max(0, n))), [list.length])
  const full = useCallback(() => {
    // dopo il clic il pulsante non tiene il focus: Spazio/Invio tornano a cambiare slide
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (document.fullscreenElement) void document.exitFullscreen()
    else void root.current?.requestFullscreen?.()
  }, [])

  useEffect(() => {
    const h = Number(window.location.hash.replace('#', ''))
    if (h >= 1 && h <= list.length) { const t = window.setTimeout(() => setI(h - 1), 0); return () => window.clearTimeout(t) }
  }, [list.length])
  useEffect(() => { window.history.replaceState(null, '', `#${i + 1}`) }, [i])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      // Invio e Spazio su un pulsante o link con il focus devono attivare quel controllo, non cambiare slide
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a')) return
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); setI((c) => Math.min(list.length - 1, c + 1)) }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); setI((c) => Math.max(0, c - 1)) }
      else if (e.key === 'Home') setI(0)
      else if (e.key === 'End') setI(list.length - 1)
      else if (e.key === 'f' || e.key === 'F') full()
      else if (e.key === 'n' || e.key === 'N') setNotes((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [list.length, full])

  const s = list[i]
  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col bg-bg text-bone"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1))
        touch.current = null
      }}
    >
      {s.bg && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase(s.bg)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-bg/50 via-bg/60 to-bg/90" />
        </>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col px-[5vw] pb-[1vh] pt-[3.5vh]" style={{ fontSize: 'clamp(13px, min(1.85vw, 3.4vh), 40px)' }}>
        {s.title && <h2 className="mb-[0.6em] text-[2.6em] leading-none text-bone">{s.title}</h2>}
        <div key={i} className="min-h-0 flex-1 overflow-auto animate-[fadein_.45s_ease-out]">{s.body}</div>
        {notes && <div className="mt-[0.6em] rounded border border-amber/50 bg-black/70 p-[0.7em] text-[0.7em] text-amber">Appunti: {s.notes}</div>}
      </div>
      <div className="relative flex items-center gap-3 border-t border-line bg-bg/90 px-4 py-2 text-sm">
        <Link href="/" className="text-muted hover:text-bone" aria-label="Esci dalla presentazione">✕ Esci</Link>
        <div className="mx-3 h-1 flex-1 overflow-hidden rounded bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={list.length} aria-valuenow={i + 1}>
          <div className="h-full bg-blood transition-all" style={{ width: `${((i + 1) / list.length) * 100}%` }} />
        </div>
        <span className="mono text-muted">{i + 1}/{list.length}</span>
        <button className="rounded border border-line px-3 py-1.5 hover:text-amber" onClick={(e) => { e.currentTarget.blur(); go(i - 1) }} aria-label="Slide precedente">←</button>
        <button className="rounded border border-line px-3 py-1.5 hover:text-amber" onClick={(e) => { e.currentTarget.blur(); go(i + 1) }} aria-label="Slide successiva">→</button>
        <button className="hidden rounded border border-line px-3 py-1.5 hover:text-amber sm:block" onClick={(e) => { e.currentTarget.blur(); setNotes((v) => !v) }} title="Tasto N">Appunti</button>
        <button className="rounded border border-line px-3 py-1.5 hover:text-amber" onClick={full} title="Tasto F">Schermo intero</button>
      </div>
      <style>{`@keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}



