'use client'
import { useRef, useState } from 'react'
import { ER } from '@/lib/data'

/** Diagramma E/R generato da content/project-lucid.erschema. Due disposizioni: quella del file e quella ordinata. */
export function ErDiagram({ fit = false }: { fit?: boolean }) {
  const [mode, setMode] = useState<'ordinato' | 'file'>('ordinato')
  const [zoom, setZoom] = useState(1)
  const box = useRef<HTMLDivElement>(null)
  const svg = mode === 'ordinato' ? ER.svgOrdinato : ER.svgFile

  const full = () => {
    const el = box.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }

  return (
    <div ref={box} className={`bg-bg ${fit ? 'flex h-full min-h-0 flex-col' : ''}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <div role="group" aria-label="Disposizione" className="flex overflow-hidden rounded border border-line">
          <button className={`px-3 py-2 ${mode === 'ordinato' ? 'bg-blood text-white' : 'text-muted hover:text-bone'}`} onClick={() => setMode('ordinato')} aria-pressed={mode === 'ordinato'}>Disposizione ordinata</button>
          <button className={`px-3 py-2 ${mode === 'file' ? 'bg-blood text-white' : 'text-muted hover:text-bone'}`} onClick={() => setMode('file')} aria-pressed={mode === 'file'}>Posizioni del file</button>
        </div>
        {(
          <div className="flex items-center gap-1">
            <button className="rounded border border-line px-3 py-2 hover:text-amber" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} aria-label="Riduci">−</button>
            <span className="w-12 text-center text-muted">{Math.round(zoom * 100)}%</span>
            <button className="rounded border border-line px-3 py-2 hover:text-amber" onClick={() => setZoom((z) => Math.min(4, +(z + 0.5).toFixed(1)))} aria-label="Ingrandisci">+</button>
          </div>
        )}
        <button className="rounded border border-line px-3 py-2 hover:text-amber" onClick={full}>Schermo intero</button>
      </div>
      <div className={`er-box overflow-auto rounded border border-line bg-[#0b0909] ${fit ? 'er-fit' : ''}`} style={fit ? { height: '62vh' } : { maxHeight: '78vh' }}>
        <div style={fit ? { width: `${zoom * 100}%`, height: `${zoom * 100}%` } : { width: `${zoom * 100}%`, minWidth: zoom === 1 ? '760px' : undefined }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <p className={`mt-2 text-xs text-muted ${fit ? 'hidden' : ''}`}>
        Rettangolo = entità, rombo = relazione, ovale = attributo (chiave: evidenziato e sottolineato). Le etichette sui rami sono le cardinalità (min,max).
        Generato dal file ER Studio, ultimo salvataggio {ER.savedAt.slice(0, 10).split('-').reverse().join('/')}.
      </p>
    </div>
  )
}



