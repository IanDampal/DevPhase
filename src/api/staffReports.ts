// MOCK reports API. Later, replace the body with a fetch() to your Express API; the backend adds up the real transactions.
import { toISO } from '../lib/dateRange'
import { addDays, diffDays } from '../lib/staffFormat'
import { REPORT_UNITS, dayFigure } from '../mocks/reports'
import type { CollectionRow, DateRange } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/staff/reports/collections?from=YYYY-MM-DD&to=YYYY-MM-DD
// One row per unit with its transactions and how much was collected by each payment method.
export async function getCollectionReport(range: DateRange): Promise<CollectionRow[]> {
  await delay(350)
  const to = range.to > toISO(new Date()) ? toISO(new Date()) : range.to // no figures for days that have not happened
  const days = diffDays(range.from, to) + 1
  return REPORT_UNITS.map((u) => {
    const row = { unitId: u.id, unitName: u.name, group: u.group, transactions: 0, cash: 0, gcash: 0, salary: 0, total: 0 }
    for (let i = 0; i < days; i++) {
      const f = dayFigure(u.id, addDays(range.from, i))
      row.transactions += f.transactions
      row.cash += f.cash
      row.gcash += f.gcash
      row.salary += f.salary
    }
    row.total = row.cash + row.gcash + row.salary
    return row
  })
}