import erData from '@/generated/er.json'
import sqlData from '@/generated/sql.json'

export type ErAttr = { label: string; isKey: boolean; multivalued: boolean; composite: boolean }
export type ErEntity = {
  id: string; label: string; isWeak: boolean; identifiers: string[][]; externalIdentifiers: number
  attrs: ErAttr[]; participations: { rel: string; card: string }[]
}
export type ErRel = { id: string; label: string; kind: string; parts: { entity: string; card: string }[]; attrs: string[] }
export type SqlColumn = { name: string; type: string; pk: boolean; notNull: boolean; fk: string | null; unique: boolean; def: string }
export type SqlTable = { name: string; columns: SqlColumn[]; constraints: string[]; comment: string; hasRls: boolean }

export const ER = erData as unknown as {
  name: string; version: number; savedAt: string
  counts: { entities: number; relationships: number; attributes: number }
  extraCols: string[]; generalizations: string[]
  entities: ErEntity[]; relationships: ErRel[]; svgFile: string; svgOrdinato: string
}
export const SQL = sqlData as unknown as {
  tables: SqlTable[]; rpcs: { name: string; comment: string }[]; policies: number; securityDefiner: number
}
