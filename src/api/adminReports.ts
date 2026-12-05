// MOCK admin reports API. Later, replace the body with a fetch() to your Express API.
// Revenue and transactions come from the shared mock database. Operating expenses are NOT recorded anywhere yet, so for now
// they are a fixed share of each unit's revenue (OPEX_RATIO). The real backend will have an expenses table.
import { toISO } from '../lib/dateRange'
import { MONTH_FULL } from '../lib/reportFormat'
import { isSettled, unitList } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { ConsolidatedReport, ReportUnitRow } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

const OPEX_RATIO: Record<string, number> = { panika: 0.52, hatchery: 0.58, hostel: 0.45, dormitory: 0.5, 'staff-house': 0.6, vendors: 0.55 }
const DEFAULT_OPEX_RATIO = 0.5

const sum = (l: { amount: number }[]) => l.reduce((s, t) => s + t.amount, 0)

// Later: GET /api/admin/reports/consolidated
export async function getConsolidatedReport(): Promise<ConsolidatedReport> {
  await delay()
  const d = db()
  const today = toISO(new Date())
  const month = today.slice(0, 7)
  const dayLimit = Number(today.slice(8))
  const prevMonth = toISO(new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 1)).slice(0, 7)

  // the day shown in "Daily Turnover Summary": today, or the latest day that has sales
  const lastDay = d.txns.map((t) => t.at.slice(0, 10)).filter((x) => x <= today).sort().pop() ?? today
  const day = d.txns.some((t) => t.at.slice(0, 10) === today) ? today : lastDay

  const units: ReportUnitRow[] = unitList(d)
    .map((u): ReportUnitRow => {
      const mine = d.txns.filter((t) => t.unitId === u.id)
      const cur = mine.filter((t) => isSettled(t.payment) && t.at.slice(0, 7) === month)
      const prev = mine.filter((t) => isSettled(t.payment) && t.at.slice(0, 7) === prevMonth && Number(t.at.slice(8, 10)) <= dayLimit)
      const revenue = sum(cur)
      const onDay = mine.filter((t) => t.at.slice(0, 10) === day)
      const payment = (m: 'Cash' | 'GCash' | 'Salary Deduction') => sum(cur.filter((t) => t.payment === m))
      return {
        id: u.id,
        name: u.id === 'panika' ? 'Panika-Hub' : u.group === 'EESU' ? u.name : u.label,
        group: u.group,
        transactions: cur.length,
        revenue,
        expenses: Math.round(revenue * (OPEX_RATIO[u.id] ?? DEFAULT_OPEX_RATIO)),
        prevRevenue: sum(prev),
        prevTransactions: prev.length,
        payments: { Cash: payment('Cash'), GCash: payment('GCash'), 'Salary Deduction': payment('Salary Deduction') },
        day: {
          turnover: sum(onDay.filter((t) => isSettled(t.payment))),
          transactions: onDay.filter((t) => isSettled(t.payment)).length,
          uncollected: sum(onDay.filter((t) => !isSettled(t.payment))),
          hasSales: onDay.length > 0,
          allCollected: onDay.every((t) => isSettled(t.payment)),
        },
      }
    })
    .filter((u) => u.transactions > 0 || u.day.hasSales)

  const [y, m, dd] = day.split('-').map(Number)
  return {
    monthLabel: `${MONTH_FULL[Number(today.slice(5, 7)) - 1]} ${today.slice(0, 4)}`,
    dayLabel: `${MONTH_FULL[m - 1]} ${dd}, ${y}`,
    units,
  }
}