// MOCK admin audit log API. Later, replace the bodies with fetch() calls to your Express API (the server writes the audit lines itself).
import { identify } from '../lib/audit'
import { toISO } from '../lib/dateRange'
import { peso } from '../lib/format'
import { addDays } from '../lib/staffFormat'
import { unitList } from '../lib/txn'
import { db, logEvent } from '../mocks/staffDb'
import type { AuditEntry } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

export const AUDIT_DAYS = 30 // the log shows the last 30 days

const BOOKING_UNITS = new Set(['hostel', 'avr', 'sinag', 'mesc', 'tsac'])

// Later: GET /api/admin/audit-log?days=30
export async function getAuditLog(): Promise<{ entries: AuditEntry[]; units: number }> {
  await delay()
  const d = db()
  const since = addDays(toISO(new Date()), -AUDIT_DAYS)
  const units = unitList(d)
  const nameOf = new Map(units.map((u) => [u.id, u.id === 'panika' ? 'Panika-Hub' : u.label]))

  // every sale / record in the transaction list is a "Created" event
  const sales: AuditEntry[] = d.txns
    .filter((t) => t.at.slice(0, 10) >= since)
    .map((t) => {
      const unit = nameOf.get(t.unitId) ?? t.unitId
      const booking = BOOKING_UNITS.has(t.unitId)
      return {
        id: `t-${t.id}`,
        at: t.at,
        user: t.staff,
        ...identify(t.staff, d.staffAccounts),
        action: 'Created' as const,
        module: booking ? 'Bookings' : 'Transactions',
        recordId: t.id,
        details: booking ? `${unit} reservation · ${t.customer || 'Walk-in'} · ${peso(t.amount)}` : `${t.kind === 'receipt' ? 'Sale recorded' : 'Record logged'} · ${unit} · ${peso(t.amount)}`,
      }
    })

  const stored = d.auditLog.filter((e) => e.at.slice(0, 10) >= since)
  const entries = [...sales, ...stored].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : a.id < b.id ? 1 : -1))
  return { entries, units: new Set(d.txns.filter((t) => t.at.slice(0, 10) >= since).map((t) => t.unitId)).size }
}

// Later: POST /api/admin/audit-log/export (the server records every export itself)
export async function recordExport(module: string, details: string): Promise<void> {
  const year = new Date().getFullYear()
  logEvent({ action: 'Exported', module, recordId: `RPT-${year}-${String(db().auditLog.length + 1).padStart(4, '0')}`, details })
}
