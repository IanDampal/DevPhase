// MOCK transaction history API. Later, replace the bodies with fetch() calls to your Express API.
import { dateOf, toHistory, unitList } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { DateRange, HistoryTransaction, HistoryUnit } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/staff/history/units
export async function getHistoryUnits(): Promise<HistoryUnit[]> {
  return unitList(db())
}

// Later: GET /api/staff/history?from=YYYY-MM-DD&to=YYYY-MM-DD (newest first). The backend filters by what the staff role may see.
export async function getHistory(range: DateRange): Promise<HistoryTransaction[]> {
  await delay(200)
  const d = db()
  const units = unitList(d)
  return d.txns
    .filter((t) => dateOf(t.at) >= range.from && dateOf(t.at) <= range.to)
    .map((t) => toHistory(t, units))
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}
