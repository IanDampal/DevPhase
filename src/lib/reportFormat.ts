import { toISO } from './dateRange'
import type { CollectionRow, DateRange, ReportKind } from '../types'

export const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export interface PeriodOption {
  value: string
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')

// The last 12 months, newest first: value "2026-11", label "November 2026".
export function monthOptions(today: string): PeriodOption[] {
  const d = new Date(`${today}T00:00`)
  return Array.from({ length: 12 }, (_, i) => {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1)
    return { value: `${m.getFullYear()}-${pad(m.getMonth() + 1)}`, label: `${MONTH_FULL[m.getMonth()]} ${m.getFullYear()}` }
  })
}

// The last 4 quarters, newest first: value "2026-4", label "Q4 2026".
export function quarterOptions(today: string): PeriodOption[] {
  const d = new Date(`${today}T00:00`)
  let y = d.getFullYear()
  let q = Math.floor(d.getMonth() / 3) + 1
  return Array.from({ length: 4 }, () => {
    const o = { value: `${y}-${q}`, label: `Q${q} ${y}` }
    q -= 1
    if (q === 0) {
      q = 4
      y -= 1
    }
    return o
  })
}

export function rangeFor(kind: ReportKind, pick: string): DateRange {
  if (kind === 'daily') return { from: pick, to: pick }
  if (kind === 'monthly') {
    const [y, m] = pick.split('-').map(Number)
    return { from: `${y}-${pad(m)}-01`, to: toISO(new Date(y, m, 0)) }
  }
  const [y, q] = pick.split('-').map(Number)
  return { from: `${y}-${pad((q - 1) * 3 + 1)}-01`, to: toISO(new Date(y, q * 3, 0)) }
}

export function sumRows(rows: CollectionRow[]) {
  const t = { transactions: 0, cash: 0, gcash: 0, salary: 0, total: 0 }
  for (const r of rows) {
    t.transactions += r.transactions
    t.cash += r.cash
    t.gcash += r.gcash
    t.salary += r.salary
    t.total += r.total
  }
  return t
}

export const share = (part: number, whole: number) => (whole > 0 ? `${((part / whole) * 100).toFixed(1)}%` : '0.0%')

// CSV that Excel opens directly. (A real .xlsx would come from the backend.)
export function reportCsv(title: string, rows: CollectionRow[]) {
  const t = sumRows(rows)
  const line = (cells: (string | number)[]) => cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')
  return (
    '﻿' +
    [
      line([title]),
      line(['IGP unit', 'Transactions', 'Cash', 'GCash', 'Salary Deduction', 'Total Revenue']),
      ...rows.map((r) => line([r.unitName, r.transactions, r.cash.toFixed(2), r.gcash.toFixed(2), r.salary.toFixed(2), r.total.toFixed(2)])),
      line(['Total collections', t.transactions, t.cash.toFixed(2), t.gcash.toFixed(2), t.salary.toFixed(2), t.total.toFixed(2)]),
    ].join('\r\n')
  )
}