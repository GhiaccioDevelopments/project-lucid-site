import type { Metadata } from 'next'
import { PageHead, Section, Reveal, Callout } from '@/components/ui'
import { DOWNLOADS, formatSize, isAvailable, type DownloadInfo } from '@/lib/downloads'

export const metadata: Metadata = { title: 'Download', description: 'Scarica Project Lucid per Windows e macOS: dimensioni, SHA-256, requisiti e istruzioni di installazione.' }

function Card({ d, children }: { d: DownloadInfo; children: React.ReactNode }) {
  const ok = isAvailable(d)
  return (
    <div className="card flex h-full flex-col p-6">
      <h2 className="text-4xl text-bone">{d.id === 'windows' ? 'Windows' : 'macOS'}</h2>
      <p className="text-muted">{d.label}</p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[0.95rem]">
        <dt className="text-muted">File</dt><dd className="mono">{d.fileName}</dd>
        <dt className="text-muted">Dimensione</dt><dd>{formatSize(d.bytes)} <span className="text-muted">({d.bytes.toLocaleString('it-IT')} byte)</span></dd>
        <dt className="text-muted">SHA-256</dt><dd className="mono break-all text-xs leading-relaxed md:text-sm">{d.sha256}</dd>
      </dl>
      <div className="mt-6">
        {ok ? (
          <a href={d.url} className="btn btn-primary w-full sm:w-auto" download>Scarica per {d.id === 'windows' ? 'Windows' : 'macOS'}</a>
        ) : (
          <span className="btn btn-disabled w-full sm:w-auto" aria-disabled="true" role="link">Download in arrivo</span>
        )}
      </div>
      <div className="prose-lucid mt-6 border-t border-line pt-5 text-[0.95rem]">{children}</div>
    </div>
  )
}

export default function Download() {
  return (
    <>
      <PageHead eyebrow="Download" title="Scarica Project Lucid" intro={<p>Due build, circa 300 MiB ciascuna. Controlla l&apos;impronta SHA-256 per essere sicuro che il file sia integro: in PowerShell <code>Get-FileHash &quot;Project Lucid.zip&quot;</code>, su Mac <code>shasum -a 256 ProjectLucid_Mac.zip</code>.</p>} />
      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Card d={DOWNLOADS.windows}>
              <h3 className="mb-2 text-2xl text-amber">Installazione</h3>
              <ol className="list-decimal pl-6 text-[#d6ccb6]">
                <li>Scarica lo zip ed <strong>estrailo</strong> (tasto destro → Estrai tutto): non avviare il gioco da dentro lo zip.</li>
                <li>Apri la cartella <code>Project Lucid</code> e avvia <code>Project Lucid.exe</code>.</li>
                <li>Se Windows mostra <em>&quot;Windows ha protetto il PC&quot;</em> (SmartScreen, il gioco non è firmato): <strong>Ulteriori informazioni → Esegui comunque</strong>.</li>
                <li>Se webcam o microfono non funzionano: Impostazioni → Privacy e sicurezza → Fotocamera / Microfono, consenti l&apos;accesso alle app desktop.</li>
              </ol>
            </Card>
          </Reveal>
          <Reveal delay={0.08}>
            <Card d={DOWNLOADS.macos}>
              <h3 className="mb-2 text-2xl text-amber">Installazione</h3>
              <p>Build universale (Intel + Apple Silicon), non firmata. <strong>Non è mai stata provata su un Mac reale</strong>, solo con test automatici sulla logica.</p>
              <ol className="list-decimal pl-6 text-[#d6ccb6]">
                <li>Estrai lo zip e copia <code>Project Lucid.app</code> sul Mac.</li>
                <li>Nel Terminale, dalla cartella che la contiene:
                  <pre className="mono mt-2 overflow-x-auto rounded border border-line bg-black/50 p-3 text-xs text-amber">{`xattr -cr "Project Lucid.app"\ncodesign --force --deep -s - "Project Lucid.app"`}</pre>
                </li>
                <li>Apri l&apos;app; se serve, tasto destro → <strong>Apri</strong>.</li>
                <li>Al primo avvio macOS chiede il permesso per <strong>Fotocamera</strong> e <strong>Microfono</strong>: rispondi Consenti. Se rifiuti: Impostazioni di Sistema → Privacy e sicurezza.</li>
              </ol>
              <p className="mt-2 text-sm text-muted">In caso di problemi il log è in <code>~/Library/Logs/Unity/Player.log</code>.</p>
            </Card>
          </Reveal>
        </div>
      </Section>
      <Section>
        <Reveal>
          <Callout tone="warn" title="Cosa controllare">
            <p>Requisiti minimi di CPU, RAM e GPU non ancora misurati. Il gioco è in sviluppo: alcune parti sono state provate solo con test automatici. Webcam e microfono sono facoltativi; niente viene salvato né inviato. Vedi anche la pagina <a className="underline" href="../gioco/">Come si gioca</a>.</p>
          </Callout>
        </Reveal>
      </Section>
    </>
  )
}
