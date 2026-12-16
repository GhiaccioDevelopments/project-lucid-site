import Link from 'next/link'
import { Section, Reveal } from '@/components/ui'
import { Trailer, Shot } from '@/components/Media'
import { Eye } from '@/components/Chrome'
import { FEATURES } from '@/lib/content'

export default function Home() {
  return (
    <>
      <div className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/img/corridoio-blu.webp`} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-bg/20 via-bg/70 to-bg" />
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-14 text-center md:pt-24">
          <Reveal>
            <div className="mx-auto mb-6 flex w-fit items-center gap-3 text-muted"><Eye className="h-8 w-12" /><span className="eyebrow">Horror psicologico · Windows e macOS</span></div>
            <h1 className="flicker text-[3.4rem] leading-none text-bone sm:text-7xl md:text-[8rem]">Project Lucid</h1>
            <p className="mt-4 font-display text-2xl text-blood md:text-4xl">Non battere le palpebre.</p>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted md:text-xl">
              Un horror in prima persona che ti guarda: la <strong className="text-bone">webcam</strong> segue i tuoi occhi, il <strong className="text-bone">microfono</strong> ascolta il tuo rumore, un <strong className="text-bone">database</strong> ricorda la tua partita.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/download/" className="btn btn-primary">Scarica il gioco</Link>
              <Link href="/video/" className="btn btn-ghost">Guarda il tutorial</Link>
              <Link href="/database/" className="btn btn-ghost">Il database</Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="mx-auto mt-12 max-w-4xl text-left">
            <Trailer />
          </Reveal>
        </div>
      </div>

      <Section eyebrow="Cos'è" title="Entri di notte in un ospedale chiuso dal 1997">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ['Il gioco', 'Project Lucid è un horror psicologico in prima persona per PC, fatto con Unity. Interpreti Alex Hale, entrato di notte nel Saint Catherine Hospital. Per uscire devi tenere gli occhi aperti, nel gioco e nella vita vera.'],
            ['Il trucco', 'THE WATCHER si muove solo quando non lo guardi e sente il tuo rumore. Una webcam normale non è un eye tracking professionale: stima gli occhi aperti o chiusi e il gioco funziona anche senza webcam e senza microfono.'],
            ['Il database', 'Account, partite, checkpoint, salvataggi nel cloud, trofei, classifica e impostazioni stanno in un database PostgreSQL su Supabase. È la parte che abbiamo progettato con il diagramma E/R.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08}>
              <div className="card h-full p-6">
                <h3 className="text-3xl text-bone">{t}</h3>
                <p className="mt-3 text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section eyebrow="Caratteristiche" title="Cosa fa il gioco">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Reveal key={f.t} delay={(i % 4) * 0.06}>
              <div className="card card-hover h-full p-5">
                <h3 className="text-2xl text-amber">{f.t}</h3>
                <p className="mt-2 text-[0.95rem] text-muted">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section eyebrow="Dal trailer" title="Il Saint Catherine Hospital">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Shot src="/img/reception.webp" alt="La reception dell'ospedale al buio" className="md:col-span-2 md:row-span-2" />
          <Shot src="/img/watcher.webp" alt="THE WATCHER fermo in una stanza" />
          <Shot src="/img/nurse.webp" alt="THE NURSE: non ti vede, ti ascolta" />
          <Shot src="/img/patient.webp" alt="THE PATIENT accanto agli armadietti" />
          <Shot src="/img/quadro.webp" alt="La stanza del quadro elettrico" />
        </div>
      </Section>

      <Section>
        <Reveal>
          <div className="card flex flex-col items-center gap-5 p-10 text-center">
            <h2 className="text-4xl md:text-5xl">Pronto a non chiudere gli occhi?</h2>
            <p className="max-w-xl text-muted">Download per Windows e macOS, guida ai comandi e alla calibrazione, schema del database e documenti del progetto.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/download/" className="btn btn-primary">Download</Link>
              <Link href="/gioco/" className="btn btn-ghost">Come si gioca</Link>
              <Link href="/presenta/" className="btn btn-ghost">Modalità presentazione</Link>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
