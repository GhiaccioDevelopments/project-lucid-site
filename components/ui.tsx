'use client'
import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Section({ id, eyebrow, title, intro, children, className = '' }: { id?: string; eyebrow?: string; title?: string; intro?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-5 py-14 md:py-20 scroll-mt-20 ${className}`}>
      {(eyebrow || title || intro) && (
        <Reveal className="mb-9 max-w-3xl">
          {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
          {title && <h2 className="text-4xl md:text-5xl">{title}</h2>}
          {intro && <div className="prose-lucid mt-4 text-lg text-muted">{intro}</div>}
        </Reveal>
      )}
      {children}
    </section>
  )
}

export function PageHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: ReactNode }) {
  return (
    <header className="mx-auto w-full max-w-6xl px-5 pt-14 pb-4 md:pt-20">
      <div className="eyebrow mb-3">{eyebrow}</div>
      <h1 className="flicker text-5xl md:text-7xl text-bone">{title}</h1>
      {intro && <div className="prose-lucid mt-5 max-w-3xl text-lg md:text-xl text-muted">{intro}</div>}
    </header>
  )
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'warn'; title: string; children: ReactNode }) {
  const c = tone === 'warn' ? 'border-amber/60' : 'border-blood/60'
  return (
    <div className={`card border-l-4 ${c} p-5`}>
      <div className="font-display text-xl text-bone mb-1">{title}</div>
      <div className="prose-lucid text-[0.95rem] [&>p:last-child]:mb-0">{children}</div>
    </div>
  )
}
