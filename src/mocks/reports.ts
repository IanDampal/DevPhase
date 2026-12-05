import { HISTORY_UNITS } from './history'

// How busy each unit is on an average day (made-up numbers so the reports have something to show).
const PROFILE: Record<string, { perDay: number; ticket: number; salary: number; gcash: number }> = {
  panika: { perDay: 13, ticket: 210, salary: 0.14, gcash: 0.4 },
  hatchery: { perDay: 6, ticket: 330, salary: 0.07, gcash: 0.35 },
  hostel: { perDay: 4, ticket: 340, salary: 0.1, gcash: 0.45 },
  dormitory: { perDay: 5, ticket: 250, salary: 0.1, gcash: 0.4 },
  'staff-house': { perDay: 3, ticket: 330, salary: 1, gcash: 0 },
  vendors: { perDay: 2.5, ticket: 270, salary: 0, gcash: 0.5 },
  avr: { perDay: 0.3, ticket: 1500, salary: 0, gcash: 0.3 },
  smog: { perDay: 0.2, ticket: 3500, salary: 0, gcash: 0.5 },
  mesc: { perDay: 0.2, ticket: 2500, salary: 0, gcash: 0.4 },
  tsac: { perDay: 0.3, ticket: 1800, salary: 0, gcash: 0.3 },
}

// Same input always gives the same number, so a report doesn't change when you reopen it.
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

export function dayFigure(unitId: string, date: string) {
  const p = PROFILE[unitId]
  const weekend = [0, 6].includes(new Date(`${date}T00:00`).getDay())
  const mean = p.perDay * (weekend ? 0.5 : 1)
  const r = rand(`${unitId}${date}n`)
  const transactions = mean < 1 ? (r < mean ? 1 : 0) : Math.round(mean * (0.4 + 1.2 * r))
  if (transactions === 0) return { transactions: 0, cash: 0, gcash: 0, salary: 0 }
  const total = Math.round((transactions * p.ticket * (0.7 + 0.6 * rand(`${unitId}${date}t`))) / 10) * 10
  const salary = Math.round((total * p.salary * (0.6 + 0.8 * rand(`${unitId}${date}s`))) / 10) * 10
  const salaryCapped = Math.min(salary, total)
  const rest = total - salaryCapped
  const gcash = Math.round((rest * p.gcash) / 10) * 10
  return { transactions, cash: rest - gcash, gcash, salary: salaryCapped }
}

export const REPORT_UNITS = HISTORY_UNITS