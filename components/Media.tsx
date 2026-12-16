import { TRAILER_EMBED, TRAILER_PAGE, TUTORIAL_EMBED, TUTORIAL_MP4, TUTORIAL_POSTER } from '@/lib/media'
import { withBase } from '@/lib/url'

export function Shot({ src, alt, className = '', caption }: { src: string; alt: string; className?: string; caption?: string }) {
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(src)} alt={alt} loading="lazy" className="h-full w-full rounded border border-line object-cover" />
      {caption && <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}

export function Trailer() {
  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-md border border-line bg-black shadow-[0_30px_80px_-30px_rgba(196,51,42,0.55)]">
        <iframe src={TRAILER_EMBED} title="Trailer di Project Lucid" className="absolute inset-0 h-full w-full" allow="fullscreen; autoplay" allowFullScreen loading="lazy" />
      </div>
      <p className="mt-2 text-sm text-muted">
        Trailer (v2). Non si carica? <a className="underline hover:text-bone" href={TRAILER_PAGE} target="_blank" rel="noreferrer">Aprilo su Streamable</a>.
      </p>
    </div>
  )
}

/** Player del video tutorial: mp4 locale, embed oppure segnaposto. Si imposta in lib/media.ts. */
export function TutorialPlayer() {
  if (TUTORIAL_MP4) {
    return (
      <video controls preload="metadata" poster={withBase(TUTORIAL_POSTER)} className="aspect-video w-full rounded-md border border-line bg-black">
        <source src={withBase(TUTORIAL_MP4)} type="video/mp4" />
      </video>
    )
  }
  if (TUTORIAL_EMBED) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-md border border-line bg-black">
        <iframe src={TUTORIAL_EMBED} title="Video tutorial di Project Lucid" className="absolute inset-0 h-full w-full" allow="fullscreen; autoplay; picture-in-picture" allowFullScreen loading="lazy" />
      </div>
    )
  }
  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-md border border-line bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(TUTORIAL_POSTER)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 blur-[2px]" />
      <div className="relative px-6 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-bone/40">
          <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 fill-bone/70" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
        </div>
        <p className="font-display text-3xl text-bone md:text-5xl">Il video tutorial arriva presto</p>
        <p className="mt-3 text-muted">Cosa fa il gioco, come si usa, come è fatto il diagramma E/R. Durata prevista: 3-5 minuti.</p>
      </div>
    </div>
  )
}
