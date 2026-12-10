// Sample audit trail: staff sign-ins and a spread of record changes over the last 30 days.
// (Sales are not listed here: the audit page reads them straight from the transaction list.)
import { identify } from '../lib/audit'
import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { AuditEntry, InventoryVariant, StaffAccount } from '../types'

function rand(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
const hhmm = (r: number, from: number, span: number) => {
  const mins = from * 60 + Math.floor(r * span * 60)
  return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`
}

export function mockAuditLog(accounts: StaffAccount[], inventory: InventoryVariant[]): AuditEntry[] {
  const today = toISO(new Date())
  const year = today.slice(0, 4)
  const out: AuditEntry[] = []
  const active = accounts.filter((a) => a.status === 'Active')
  let n = 0
  const add = (e: Omit<AuditEntry, 'id' | 'username' | 'role'>) => {
    const who = identify(e.user, accounts)
    out.push({ id: `seed-${(n += 1)}`, ...who, ...e })
  }

  // sign-ins: most people sign in most weekdays, early in the morning
  for (let off = -30; off <= 0; off++) {
    const date = addDays(today, off)
    const weekend = [0, 6].includes(new Date(`${date}T00:00`).getDay())
    for (const a of active) {
      if (rand(`in${a.id}${date}`) < (weekend ? 0.08 : 0.55)) {
        add({ at: `${date}T${hhmm(rand(`it${a.id}${date}`), 7, 3)}`, user: a.name, action: 'Signed in', module: 'Authentication', recordId: `SESSION-${year}-${pad(1000 + Math.floor(rand(`is${a.id}${date}`) * 8999), 4)}`, details: 'Successful sign-in · Web application' })
      }
    }
    if (!weekend && rand(`ad${date}`) < 0.6) add({ at: `${date}T${hhmm(rand(`at${date}`), 7, 2)}`, user: 'EDRMO Administrator', action: 'Signed in', module: 'Authentication', recordId: `SESSION-${year}-${pad(1000 + Math.floor(rand(`as${date}`) * 8999), 4)}`, details: 'Successful sign-in · Web application' })
  }

  // changes to records
  const managers = accounts.filter((a) => a.role === 'Unit Manager' && a.status === 'Active')
  const staff = accounts.filter((a) => a.role === 'Staff' && a.status === 'Active')
  const director = accounts.find((a) => a.role === 'Director')
  const items = inventory.filter((v) => v.hubId === 'panika')
  const pickOf = <T,>(list: T[], r: number) => list[Math.min(list.length - 1, Math.floor(r * list.length))]
  const when = (k: string, from = 8, span = 9) => `${addDays(today, -Math.floor(rand(`${k}d`) * 29))}T${hhmm(rand(`${k}t`), from, span)}`

  for (let i = 0; i < 22; i++) {
    const v = pickOf(items, rand(`inv${i}`))
    const user = pickOf([...managers, ...staff], rand(`invu${i}`))
    if (!v || !user) continue
    const delta = 3 + Math.floor(rand(`invq${i}`) * 18)
    const from = v.stock > 0 ? Math.max(0, v.stock - delta) : delta // a restock raised it, or a sale emptied it
    add({ at: when(`inv${i}`), user: user.name, action: 'Updated', module: 'Inventory', recordId: v.sku, details: `${v.name}${v.color || v.size ? ` (${[v.color, v.size].filter(Boolean).join(', ')})` : ''} stock adjusted: ${from} → ${v.stock} pieces` })
  }
  for (let i = 0; i < 6; i++) {
    const user = pickOf(managers, rand(`pru${i}`))
    if (user) add({ at: when(`pr${i}`), user: user.name, action: 'Updated', module: 'Inventory', recordId: `PRC-${year}-${pad(100 + i, 4)}`, details: `Unit price updated · ${pickOf(items, rand(`prp${i}`))?.name ?? 'Product'}` })
  }
  for (let i = 0; i < 3; i++) {
    const user = pickOf(managers, rand(`delu${i}`))
    if (user) add({ at: when(`del${i}`), user: user.name, action: 'Deleted', module: 'Inventory', recordId: `INV-${year}-${pad(780 + i * 7, 4)}`, details: ['Duplicate stock entry removed · Fingerlings batch', 'Discontinued item removed · Old lanyard stock', 'Duplicate supply record removed · Feeds'][i] })
  }
  for (let i = 0; i < 4; i++) {
    const user = pickOf(managers, rand(`acu${i}`))
    if (director && user) add({ at: when(`ac${i}`, 9, 6), user: director.name, action: i % 2 ? 'Created' : 'Updated', module: 'Staff Accounts', recordId: `USR-${year}-${pad(20 + i, 4)}`, details: i % 2 ? `New staff account created · ${user.name}` : `Account changed: Staff → Unit Manager · ${user.name}` })
  }
  for (let i = 0; i < 5; i++) {
    const user = pickOf([...managers, ...(director ? [director] : [])], rand(`exu${i}`))
    if (user) add({ at: when(`ex${i}`, 14, 3), user: user.name, action: 'Exported', module: 'Reports', recordId: `RPT-${year}-${pad(110 + i, 4)}`, details: ['Consolidated revenue report exported as PDF', 'Daily turnover summary exported as CSV', 'Inventory valuation exported as CSV', 'Consolidated income report exported as CSV', 'Seasonal restock order exported as PDF'][i] })
  }
  return out
}
