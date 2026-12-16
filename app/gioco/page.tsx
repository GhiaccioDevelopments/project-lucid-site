import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead, Section, Reveal, Callout } from '@/components/ui'
import { Shot } from '@/components/Media'
import { CHAPTERS, CONTROLS, TIPS } from '@/lib/content'

export const metadata: Metadata = { title: 'Il gioco e come si gioca', description: 'Requisiti, comandi, calibrazione di webcam e microfono, capitoli e consigli per Project Lucid.' }

export default function Gioco() {
  return (
    <>
      <PageHead eyebrow="Il gioco" title="Come si gioca" intro={<p>Tutto quello che serve per iniziare: requisiti, comandi, calibrazione di webcam e microfono, capitoli e consigli. Webcam e microfono sono facoltativi: il gioco è completo anche senza.</p>} />

      <Section eyebrow="Prima di iniziare" title="Requisiti">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="card overflow-x-auto p-2">
              <table className="tbl">
                <tbody>
                  <tr><td className="text-muted">Sistema</td><td>Windows 10/11 a 64 bit. Build macOS (Intel e Apple Silicon) disponibile ma non provata su un Mac reale</td></tr>
                  <tr><td className="text-muted">Grafica</td><td>Scheda compatibile DirectX 11/12; consigliata una scheda dedicata</td></tr>
                  <tr><td className="text-muted">Ingresso</td><td>Tastiera e mouse, oppure gamepad</td></tr>
                  <tr><td className="text-muted">Webcam</td><td>Facoltativa, consigliata: il gioco è costruito intorno agli occhi</td></tr>
                  <tr><td className="text-muted">Microfono</td><td>Facoltativo, consigliato</td></tr>
                  <tr><td className="text-muted">Audio</td><td>Cuffie consigliate</td></tr>
                  <tr><td className="text-muted">Rete</td><td>Facoltativa: serve solo per account, classifica, trofei e salvataggi nel cloud</td></tr>
                  <tr><td className="text-muted">CPU, RAM, GPU minime</td><td>Non ancora misurate</td></tr>
                </tbody>
              </table>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <Callout tone="warn" title="Consiglio per l'installazione">
              <p>Estrai lo zip in un percorso con soli caratteri ASCII (senza lettere accentate): è un requisito noto del plugin di riconoscimento del volto, da confermare sulla build. Il gioco contiene scene spaventose, buio e suoni improvvisi: all&apos;avvio compare un avviso.</p>
            </Callout>
          </Reveal>
        </div>
      </Section>

      <Section eyebrow="Comandi" title="Tastiera e mouse">
        <div className="grid gap-6 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <div className="card p-2">
              <table className="tbl">
                <tbody>
                  {CONTROLS.map(([a, k]) => (
                    <tr key={a}><td>{a}</td><td className="text-right"><kbd>{k}</kbd></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-2">
            <Shot src="/img/menu.webp" alt="Il menu principale del gioco" caption="Il menu principale: Continua, Nuova partita, Online, Impostazioni, Riconoscimenti, Esci." />
            <p className="mt-4 text-sm text-muted">Con il gamepad: levetta sinistra per muoversi, destra per guardare, Sud (A/Croce) per interagire, Est (B/Cerchio) per accovacciarsi, Start per la pausa.</p>
          </Reveal>
        </div>
      </Section>

      <Section eyebrow="Webcam e microfono" title="Calibrazione e privacy">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="card h-full p-6 prose-lucid">
              <h3 className="mb-3 text-3xl text-amber">Webcam</h3>
              <p>Al primo avvio il gioco chiede il consenso: <strong>Attiva</strong>, <strong>Gioca senza</strong> oppure <strong>Chiedimelo dopo</strong>. Si può cambiare in ogni momento dalle Impostazioni.</p>
              <p>La calibrazione dura circa 9,5 secondi e va rifatta a ogni avvio. Siediti come giocherai, con il volto illuminato:</p>
              <ol className="mb-3 list-decimal pl-6 text-[#d6ccb6]">
                <li>guarda il punto al centro con gli occhi aperti (2,5 s);</li>
                <li>chiudi gli occhi (2 s);</li>
                <li>segui il punto nei quattro angoli (1,25 s ciascuno).</li>
              </ol>
              <p>Nel Capitolo 1 la schermata si apre da sola una volta; se la chiudi con <kbd>Esc</kbd> puoi riaprirla da <strong>Esc → Calibra webcam</strong>. Senza calibrazione il gioco non usa gli occhi.</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card h-full p-6 prose-lucid">
              <h3 className="mb-3 text-3xl text-amber">Microfono</h3>
              <p>Da <strong>Impostazioni → Calibra microfono</strong> (in partita): una breve misura del silenzio e poi della voce normale. Il risultato resta solo in memoria. Senza calibrazione il gioco usa un rumore di fondo predefinito che si adatta lentamente.</p>
              <h3 className="mb-3 mt-6 text-3xl text-amber">Privacy</h3>
              <p>L&apos;immagine della webcam è letta in memoria e sovrascritta a ogni frame; del microfono si calcola solo il livello di volume. <strong>Niente viene salvato, riprodotto o inviato</strong>. Online arrivano soltanto dati di gioco: partite, tempi, checkpoint, trofei.</p>
              <p>Mentre la webcam è accesa compare l&apos;indicatore <code>CAMERA ACTIVE</code>.</p>
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-5">
          <Callout title="Se la webcam o il microfono non funzionano">
            <p>Apri <strong>Impostazioni di Windows → Privacy e sicurezza → Fotocamera / Microfono</strong> e attiva l&apos;accesso, compreso &quot;Consenti alle app desktop&quot;; chiudi le altre app che usano la webcam (Teams, Zoom, browser). Poi disattiva e riattiva la periferica nelle Impostazioni del gioco. Su Mac: Impostazioni di Sistema → Privacy e sicurezza.</p>
          </Callout>
        </Reveal>
      </Section>

      <Section eyebrow="La storia" title="I sei capitoli">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c, i) => (
            <Reveal key={c.n} delay={(i % 3) * 0.06}>
              <div className="card h-full p-5">
                <div className="font-display text-5xl text-blood">{c.n}</div>
                <h3 className="mt-1 text-2xl text-bone">{c.t}</h3>
                <p className="mt-2 text-[0.95rem] text-muted">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Shot src="/img/corridoio.webp" alt="Il corridoio" />
          <Shot src="/img/archivio.webp" alt="L'archivio" />
          <Shot src="/img/stanza.webp" alt="Una stanza con un letto" />
          <Shot src="/img/titolo.webp" alt="Titolo: Don't blink" />
        </div>
      </Section>

      <Section eyebrow="Consigli" title="Per sopravvivere">
        <Reveal>
          <ul className="grid gap-3 md:grid-cols-2">
            {TIPS.map((t) => (
              <li key={t} className="card p-4 text-muted"><span className="mr-2 text-blood">▸</span>{t}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/download/" className="btn btn-primary">Scarica il gioco</Link>
            <Link href="/video/" className="btn btn-ghost">Guarda il tutorial</Link>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
