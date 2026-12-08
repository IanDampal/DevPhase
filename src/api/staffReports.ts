// MOCK reports API. Later, replace the bodies with fetch() calls to your Express API; the backend adds up the real transactions.
import { dateOf, isSettled, unitList } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { CollectionRow, DateRange, HistoryUnit } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/staff/reports/units
export async function getReportUnits(): Promise<HistoryUnit[]> {
  return unitList(db())
}

// Later: GET /api/staff/reports/collections?from=YYYY-MM-DD&to=YYYY-MM-DD
// One row per unit: how many transactions and how much was collected by each payment method.
export async function getCollectionReport(range: DateRange): Promise<CollectionRow[]> {
  await delay(250)
  const d = db()
  const rows = new Map<string, CollectionRow>(unitList(d).map((u) => [u.id, { unitId: u.id, unitName: u.name, group: u.group, transactions: 0, cash: 0, gcash: 0, salary: 0, total: 0 }]))
  for (const t of d.txns) {
    const day = dateOf(t.at)
    const row = rows.get(t.unitId)
    if (!row || day < range.from || day > range.to || !isSettled(t.payment)) continue
    row.transactions += 1
    if (t.payment === 'Cash') row.cash += t.amount
    else if (t.payment === 'GCash') row.gcash += t.amount
    else row.salary += t.amount
    row.total += t.amount
  }
  return [...rows.values()]
}