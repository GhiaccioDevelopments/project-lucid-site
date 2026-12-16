// Genera dal file content/project-lucid.erschema (ER Studio) e da content/schema_er.sql
// tutto cio' che il sito mostra del database. Nessuna entita' o attributo e' scritto a mano:
// quando arriva un nuovo .erschema basta sostituire il file e rifare la build.
//   uscita: generated/er.json  generated/er-file.svg  generated/er-ordinato.svg  generated/sql.json
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'generated')
fs.mkdirSync(OUT, { recursive: true })

const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/project-lucid.erschema'), 'utf8'))
const dg = schema.diagram
const nodes = dg.nodes || []
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
// archi verso nodi che non esistono (file modificato a meta') vengono ignorati invece di far fallire la build
const edges = (dg.edges || []).filter((e) => byId[e.sourceId] && byId[e.targetId])

// ------------------------------------------------------------------ modello
const attrEdges = edges.filter((e) => e.type === 'attribute')
const connEdges = edges.filter((e) => e.type === 'connector')
const ownerOf = {}
const attrsOf = {}
for (const e of attrEdges) {
  ownerOf[e.sourceId] = e.targetId
  ;(attrsOf[e.targetId] ||= []).push(e.sourceId)
}

const isMax1 = (c) => /,\s*1\s*\)/.test(c)
const maxOf = (c) => (c.match(/,\s*([0-9]+|N|n)\s*\)/) || [])[1] || 'N'

// campi opzionali: se il file li contiene (versioni future) compaiono come colonne
const OPTIONAL_FIELDS = ['dataType', 'domain', 'datatype', 'isOptional', 'optional', 'isNullable', 'isRequired', 'mandatory']
const extraCols = OPTIONAL_FIELDS.filter((f) => nodes.some((n) => n.type === 'attribute' && n[f] !== undefined))

const entities = nodes
  .filter((n) => n.type === 'entity')
  .map((n) => ({
    id: n.id,
    label: n.label,
    isWeak: !!n.isWeak,
    identifiers: (n.internalIdentifiers || []).map((i) => i.attributeIds.map((a) => byId[a]?.label || a)),
    externalIdentifiers: (n.externalIdentifiers || []).length,
    attrs: (attrsOf[n.id] || []).map((a) => {
      const x = byId[a]
      const o = {
        label: x.label,
        isKey: !!x.isIdentifier || (n.internalIdentifiers || []).some((i) => i.attributeIds.includes(a)),
        multivalued: !!x.isMultivalued,
        composite: !!x.isCompositeInternal,
      }
      for (const f of extraCols) o[f] = x[f]
      return o
    }),
    participations: (n.relationshipParticipations || []).map((p) => ({ rel: byId[p.relationshipId]?.label || p.relationshipId, card: p.cardinality })),
  }))

const relationships = nodes
  .filter((n) => n.type === 'relationship')
  .map((r) => {
    const parts = []
    for (const e of connEdges) {
      const other = e.targetId === r.id ? e.sourceId : e.sourceId === r.id ? e.targetId : null
      if (!other) continue
      const ent = byId[other]
      const p = (ent.relationshipParticipations || []).find((q) => q.id === e.participationId)
      parts.push({ entity: ent.label, card: p?.cardinality || '' })
    }
    let kind = ''
    if (parts.length === 2) {
      const [a, b] = parts
      const am = maxOf(a.card) === '1' ? '1' : 'N'
      const bm = maxOf(b.card) === '1' ? '1' : 'N'
      kind = am === 'N' && bm === 'N' ? 'N:M' : am === '1' && bm === '1' ? '1:1' : '1:N'
      if (am === 'N' && bm === '1') kind = `1:N (${a.entity} → ${b.entity})`
      if (am === '1' && bm === 'N') kind = `1:N (${b.entity} → ${a.entity})`
    }
    return { id: r.id, label: r.label, kind, parts, attrs: (attrsOf[r.id] || []).map((a) => byId[a].label) }
  })

// generalizzazioni: il formato esatto del file non e' documentato, quindi si accettano i nomi di campo piu' probabili
const pickId = (v) => (v && typeof v === 'object' ? v.entityId || v.id || v.nodeId : v)
const genGroups = (dg.generalizationGroups || []).map((g) => {
  const parent = pickId(g.parentId ?? g.parentEntityId ?? g.parent ?? g.superEntityId ?? g.generalEntityId ?? g.supertypeId)
  const kids = g.childIds ?? g.childEntityIds ?? g.children ?? g.subEntityIds ?? g.specificEntityIds ?? g.subtypeIds ?? []
  const children = (Array.isArray(kids) ? kids : [kids]).map(pickId).filter((id) => byId[id])
  const flags = [g.coverage ?? (g.isTotal === undefined ? undefined : g.isTotal ? 'totale' : 'parziale'), g.disjointness ?? (g.isExclusive === undefined ? undefined : g.isExclusive ? 'esclusiva' : 'sovrapposta')].filter(Boolean)
  return { parent: byId[parent] ? parent : null, children, flags, raw: g }
})
// archi di tipo generalizzazione/ereditarieta' (figlio -> padre) non coperti da un gruppo
const genEdges = edges.filter((e) => /generali|inherit|isa|is-a|subtype|special/i.test(e.type || ''))
for (const e of genEdges) {
  if (byId[e.sourceId].type !== 'entity' || byId[e.targetId].type !== 'entity') continue
  if (genGroups.some((g) => g.parent === e.targetId && g.children.includes(e.sourceId))) continue
  const g = genGroups.find((q) => q.parent === e.targetId)
  if (g) g.children.push(e.sourceId)
  else genGroups.push({ parent: e.targetId, children: [e.sourceId], flags: [], raw: null })
}
const generalizations = genGroups.map((g) =>
  g.parent
    ? `${g.children.map((c) => byId[c].label).join(', ') || '?'} → ${byId[g.parent].label}${g.flags.length ? ` (${g.flags.join(', ')})` : ''}`
    : JSON.stringify(g.raw),
)

// ------------------------------------------------------------------ disegno SVG
const C = { ink: '#d9cfba', dim: '#8d8575', red: '#c4332a', redDim: '#7e1f1a', keyFill: '#3a1210', bg: '#0b0909', card: '#e6b85c' }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const f1 = (x) => Math.round(x * 10) / 10

function boundary(shape, toward) {
  const dx = toward.x - shape.cx
  const dy = toward.y - shape.cy
  if (!dx && !dy) return { x: shape.cx, y: shape.cy }
  const hw = shape.w / 2
  const hh = shape.h / 2
  let t
  if (shape.kind === 'entity') t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
  else if (shape.kind === 'relationship') t = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh)
  else t = 1 / Math.sqrt((dx / hw) ** 2 + (dy / hh) ** 2)
  return { x: shape.cx + dx * t, y: shape.cy + dy * t }
}

function render(pos, tf = 1) {
  // pos: id -> {x,y,w,h} (angolo in alto a sinistra)
  const S = {}
  for (const n of nodes) {
    const p = pos[n.id]
    S[n.id] = { kind: n.type, cx: p.x + p.w / 2, cy: p.y + p.h / 2, w: p.w, h: p.h }
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const s of Object.values(S)) {
    minX = Math.min(minX, s.cx - s.w / 2); maxX = Math.max(maxX, s.cx + s.w / 2)
    minY = Math.min(minY, s.cy - s.h / 2); maxY = Math.max(maxY, s.cy + s.h / 2)
  }
  const pad = 50
  const vb = [f1(minX - pad), f1(minY - pad), f1(maxX - minX + pad * 2), f1(maxY - minY + pad * 2)]
  const o = []
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" role="img" aria-label="Diagramma E/R di Project Lucid" font-family="var(--font-fell), Georgia, serif">`)
  // rami attributi
  o.push(`<g stroke="${C.dim}" stroke-width="1.4" fill="none">`)
  for (const e of attrEdges) {
    const a = S[e.sourceId], b = S[e.targetId]
    const p1 = boundary(a, { x: b.cx, y: b.cy }), p2 = boundary(b, { x: a.cx, y: a.cy })
    o.push(`<line x1="${f1(p1.x)}" y1="${f1(p1.y)}" x2="${f1(p2.x)}" y2="${f1(p2.y)}"/>`)
  }
  o.push('</g>')
  // rami entita'-relazione + cardinalita'
  const labels = []
  o.push(`<g stroke="${C.ink}" stroke-width="2" fill="none">`)
  for (const e of connEdges) {
    const en = byId[e.sourceId].type === 'entity' ? e.sourceId : e.targetId
    const rl = en === e.sourceId ? e.targetId : e.sourceId
    const a = S[en], b = S[rl]
    const p1 = boundary(a, { x: b.cx, y: b.cy }), p2 = boundary(b, { x: a.cx, y: a.cy })
    o.push(`<line x1="${f1(p1.x)}" y1="${f1(p1.y)}" x2="${f1(p2.x)}" y2="${f1(p2.y)}"/>`)
    const part = (byId[en].relationshipParticipations || []).find((q) => q.id === e.participationId)
    if (part) {
      const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1
      const ux = dx / len, uy = dy / len
      const d = Math.min(30, len / 2)
      labels.push({ x: p1.x + ux * d - uy * 13, y: p1.y + uy * d + ux * 13, t: part.cardinality })
    }
  }
  o.push('</g>')
  // generalizzazioni: linea da ogni figlio al padre, freccia piena sul padre
  o.push(`<g stroke="${C.ink}" stroke-width="2" fill="${C.ink}">`)
  for (const g of genGroups) {
    if (!g.parent || !S[g.parent]) continue
    const P = S[g.parent]
    for (const c of g.children) {
      const K = S[c]
      if (!K) continue
      const p1 = boundary(K, { x: P.cx, y: P.cy }), p2 = boundary(P, { x: K.cx, y: K.cy })
      const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1
      const ux = dx / len, uy = dy / len, A = 14 * tf
      o.push(`<line x1="${f1(p1.x)}" y1="${f1(p1.y)}" x2="${f1(p2.x - ux * A)}" y2="${f1(p2.y - uy * A)}"/>`)
      o.push(`<polygon points="${f1(p2.x)},${f1(p2.y)} ${f1(p2.x - ux * A - uy * A * 0.5)},${f1(p2.y - uy * A + ux * A * 0.5)} ${f1(p2.x - ux * A + uy * A * 0.5)},${f1(p2.y - uy * A - ux * A * 0.5)}"/>`)
    }
  }
  o.push('</g>')
  // forme
  for (const n of nodes) {
    const s = S[n.id]
    const hw = s.w / 2, hh = s.h / 2
    if (n.type === 'entity') {
      const weak = n.isWeak
      o.push(`<rect x="${f1(s.cx - hw)}" y="${f1(s.cy - hh)}" width="${s.w}" height="${s.h}" rx="3" fill="#150f0e" stroke="${C.ink}" stroke-width="2.4"/>`)
      if (weak) o.push(`<rect x="${f1(s.cx - hw + 6)}" y="${f1(s.cy - hh + 6)}" width="${s.w - 12}" height="${s.h - 12}" rx="2" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`)
      o.push(`<text x="${f1(s.cx)}" y="${f1(s.cy + 6)}" text-anchor="middle" font-size="${f1(Math.min(19 * tf, (s.w - 18) / (n.label.length * 0.78)))}" fill="${C.ink}" font-weight="700" letter-spacing="0.5">${esc(n.label)}</text>`)
    } else if (n.type === 'relationship') {
      o.push(`<polygon points="${f1(s.cx)},${f1(s.cy - hh)} ${f1(s.cx + hw)},${f1(s.cy)} ${f1(s.cx)},${f1(s.cy + hh)} ${f1(s.cx - hw)},${f1(s.cy)}" fill="#1b0c0b" stroke="${C.red}" stroke-width="2.2"/>`)
      o.push(`<text x="${f1(s.cx)}" y="${f1(s.cy + 5)}" text-anchor="middle" font-size="${f1((n.label.length > 8 ? 14 : 16) * tf)}" fill="${C.ink}" letter-spacing="0.5">${esc(n.label)}</text>`)
    } else {
      const key = !!n.isIdentifier || ((byId[ownerOf[n.id]]?.internalIdentifiers || []).some((i) => i.attributeIds.includes(n.id)))
      o.push(`<ellipse cx="${f1(s.cx)}" cy="${f1(s.cy)}" rx="${f1(hw)}" ry="${f1(hh)}" fill="${key ? C.keyFill : '#120d0c'}" stroke="${key ? C.card : C.dim}" stroke-width="${key ? 2.4 : 1.4}"/>`)
      if (n.isMultivalued) o.push(`<ellipse cx="${f1(s.cx)}" cy="${f1(s.cy)}" rx="${f1(hw - 5)}" ry="${f1(hh - 5)}" fill="none" stroke="${C.dim}" stroke-width="1.2"/>`)
      o.push(`<text x="${f1(s.cx)}" y="${f1(s.cy + 4.5)}" text-anchor="middle" font-size="${f1(14 * tf)}" fill="${key ? C.card : C.ink}"${key ? ' text-decoration="underline" font-weight="700"' : ''}>${esc(n.label)}</text>`)
    }
  }
  for (const l of labels) {
    o.push(`<g><rect x="${f1(l.x - 19 * tf)}" y="${f1(l.y - 10 * tf)}" width="${f1(38 * tf)}" height="${f1(19 * tf)}" rx="3" fill="${C.bg}" stroke="${C.card}" stroke-width="1"/><text x="${f1(l.x)}" y="${f1(l.y + 4.5 * tf)}" text-anchor="middle" font-size="${f1(12.5 * tf)}" fill="${C.card}" font-family="ui-monospace, Consolas, monospace" font-weight="700">${esc(l.t)}</text></g>`)
  }
  o.push('</svg>')
  return { svg: o.join(''), vb }
}

// posizioni "dal file": x,y e dimensioni esattamente come nel file ER Studio
const posFile = {}
for (const n of nodes) posFile[n.id] = { x: n.x, y: n.y, w: n.width, h: n.height }

// posizioni "ordinate": entita' e relazioni come nel file (allargate), attributi disposti ad anello attorno al proprietario
function autoLayout() {
  const SC = 2.6
  const pos = {}
  const centers = {}
  for (const n of nodes.filter((m) => m.type !== 'attribute')) {
    const cx = (n.x + n.width / 2) * SC, cy = (n.y + n.height / 2) * SC
    centers[n.id] = { cx, cy }
    pos[n.id] = { x: cx - (n.width * TF) / 2, y: cy - (n.height * TF) / 2, w: n.width * TF, h: n.height * TF }
  }
  for (const [ownerId, list] of Object.entries(attrsOf)) {
    const ow = centers[ownerId]
    const ownNode = byId[ownerId]
    if (!ow) continue
    const blocked = []
    for (const e of connEdges) {
      const other = e.sourceId === ownerId ? e.targetId : e.targetId === ownerId ? e.sourceId : null
      if (other && centers[other]) blocked.push(Math.atan2(centers[other].cy - ow.cy, centers[other].cx - ow.cx))
    }
    const SL = 24
    let slots = []
    for (let i = 0; i < SL; i++) {
      const ang = (i / SL) * Math.PI * 2
      const near = blocked.some((b) => Math.abs(Math.atan2(Math.sin(ang - b), Math.cos(ang - b))) < 0.5)
      if (!near) slots.push(ang)
    }
    if (slots.length < list.length) slots = Array.from({ length: SL }, (_, i) => (i / SL) * Math.PI * 2)
    const n = list.length
    const chosen = []
    for (let i = 0; i < n; i++) chosen.push(slots[Math.min(slots.length - 1, Math.floor(((i + 0.5) * slots.length) / n))])
    const base = ownNode.type === 'entity' ? 150 + ownNode.width / 2 : 110
    list.forEach((aid, i) => {
      const a = byId[aid]
      const w = Math.max(76 * TF, a.label.length * 7.4 * TF + 28), h = 30 * TF
      const R = (base + (i % 2 ? 46 : 0) + Math.max(0, n - 6) * 6) * TF * 0.95
      const cx = ow.cx + Math.cos(chosen[i]) * R * 1.25
      const cy = ow.cy + Math.sin(chosen[i]) * R * 0.85
      pos[aid] = { x: cx - w / 2, y: cy - h / 2, w, h }
    })
  }
  for (const n of nodes) if (!pos[n.id]) pos[n.id] = posFile[n.id]
  return pos
}

const TF = 1.45 // ingrandimento del testo nella disposizione ordinata (leggibile su proiettore)
const svgFile = render(posFile)
const svgAuto = render(autoLayout(), TF)
fs.writeFileSync(path.join(OUT, 'er-file.svg'), svgFile.svg)
fs.writeFileSync(path.join(OUT, 'er-ordinato.svg'), svgAuto.svg)

fs.writeFileSync(
  path.join(OUT, 'er.json'),
  JSON.stringify(
    {
      name: dg.meta?.name || 'Project Lucid',
      version: dg.meta?.version,
      savedAt: schema.savedAt,
      counts: { entities: entities.length, relationships: relationships.length, attributes: nodes.filter((n) => n.type === 'attribute').length },
      extraCols,
      generalizations,
      entities,
      relationships,
      svgFile: svgFile.svg,
      svgOrdinato: svgAuto.svg,
    },
    null,
    1,
  ),
)

// ------------------------------------------------------------------ SQL
const sql = fs.readFileSync(path.join(ROOT, 'content/schema_er.sql'), 'utf8')
function splitTop(s) {
  const parts = []
  let d = 0, cur = ''
  for (const ch of s) {
    if (ch === '(') d++
    if (ch === ')') d--
    if (ch === ',' && d === 0) { parts.push(cur); cur = '' } else cur += ch
  }
  if (cur.trim()) parts.push(cur)
  return parts.map((x) => x.replace(/--.*$/gm, '').replace(/\s+/g, ' ').trim()).filter(Boolean)
}
const tables = []
const re = /create table (?:public\.)?(\w+)\s*\(/g
let m
while ((m = re.exec(sql))) {
  let i = re.lastIndex, d = 1
  while (d && i < sql.length) { if (sql[i] === '(') d++; else if (sql[i] === ')') d--; i++ }
  const body = sql.slice(re.lastIndex, i - 1)
  const t = { name: m[1], columns: [], constraints: [], comment: '' }
  for (const part of splitTop(body)) {
    if (/^(constraint|primary key|unique|foreign key|check)\b/i.test(part)) {
      t.constraints.push(part)
      const pk = part.match(/primary key\s*\(([^)]*)\)/i)
      if (pk) pk[1].split(',').map((x) => x.trim()).forEach((c) => (t.columns.find((q) => q.name === c).pk = true))
      const fk = part.match(/foreign key\s*\(([^)]*)\)\s*references\s+(?:public\.)?(\w+)/i)
      if (fk) fk[1].split(',').map((x) => x.trim()).forEach((c) => (t.columns.find((q) => q.name === c).fk = fk[2]))
      const uq = part.match(/unique\s*\(([^)]*)\)/i)
      if (uq) uq[1].split(',').map((x) => x.trim()).forEach((c) => { const col = t.columns.find((q) => q.name === c); if (col) col.unique = true })
      continue
    }
    const cm = part.match(/^(\w+)\s+(.+)$/)
    if (!cm) continue
    const rest = cm[2]
    const type = rest.split(/\s+(?:primary|not|default|references|check|constraint|unique|null)\b/i)[0].trim()
    const ref = rest.match(/references\s+(?:public\.|auth\.)?(\w+)\s*\(/i)
    t.columns.push({
      name: cm[1],
      type,
      pk: /primary key/i.test(rest),
      notNull: /not null/i.test(rest) || /primary key/i.test(rest),
      fk: ref ? ref[1] : null,
      unique: /\bunique\b/i.test(rest),
      def: (rest.match(/default\s+((?:'[^']*'|[\w.()]+))/i) || [])[1] || '',
    })
  }
  tables.push(t)
}
for (const t of tables) {
  const c = sql.match(new RegExp(`comment on table\\s+public\\.${t.name}\\s+is\\s+'((?:[^']|'')*)'`, 'i'))
  if (c) t.comment = c[1].replace(/''/g, "'")
  t.hasRls = new RegExp(`alter table public\\.${t.name}\\s+enable row level security`, 'i').test(sql)
}
const rpcs = []
const rr = /create function public\.(\w+)\(/g
while ((m = rr.exec(sql))) {
  const c = sql.match(new RegExp(`comment on function public\\.${m[1]}\\([^)]*\\)\\s+is\\s+'((?:[^']|'')*)'`, 'i'))
  rpcs.push({ name: m[1], comment: c ? c[1].replace(/''/g, "'") : '' })
}
const policies = (sql.match(/create policy/gi) || []).length
fs.writeFileSync(path.join(OUT, 'sql.json'), JSON.stringify({ tables, rpcs, policies, securityDefiner: (sql.match(/security definer/gi) || []).length }, null, 1))

console.log(`[build-er] ${entities.length} entita', ${relationships.length} relazioni, ${nodes.filter((n) => n.type === 'attribute').length} attributi; ${tables.length} tabelle SQL, ${rpcs.length} RPC`)


