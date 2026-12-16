import type { Metadata } from 'next'
import { Presenter } from '@/components/Presenter'

export const metadata: Metadata = { title: 'Presentazione', description: 'Presentazione di circa 5 minuti di Project Lucid: gioco, database E/R, sicurezza, strumenti.' }

export default function Presenta() {
  return <Presenter />
}
