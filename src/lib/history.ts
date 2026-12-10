import type { HistoryTransaction } from '../types'

export type UnitFilter = { group: 'all' } | { group: 'EESU' | 'FMU'; id?: string }

export function matchesUnit(t: Pick<HistoryTransaction, 'group' | 'unitId'>, f: UnitFilter) {
  if (f.group === 'all') return true
  if (t.group !== f.group) return false
  return f.id === undefined || t.unitId === f.id
}

// Plain-text copy of a receipt / record, used by the Download button. (The real backend would give a PDF.)
export function receiptText(t: HistoryTransaction, date: string, time: string, peso: (n: number) => string) {
  const lines = [
    `EDRMO SIMS - ${t.kind === 'receipt' ? 'RECEIPT' : 'RECORD'} ${t.id}`,
    `Unit: ${t.unitName}`,
    `Date: ${date} ${time}`,
    t.customer ? `Customer: ${t.customer}` : '',
    `Staff: ${t.staff}`,
    '',
    t.breakdownTitle.toUpperCase(),
    ...t.lines.map((l) => `${l.label} (${l.sub})  ${peso(l.amount)}`),
    '',
    `Subtotal: ${peso(t.amount + t.discount)}`,
    `Discount: ${peso(t.discount)}`,
    `TOTAL: ${peso(t.amount)}`,
    `Payment: ${t.payment}${t.reference ? ` (Ref: ${t.reference})` : ''}`,
  ]
  return lines.filter((l, i) => l !== '' || i > 0).join('\n')
}
