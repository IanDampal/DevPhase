import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { HistoryTransaction, HistoryUnit, PaymentMethod } from '../types'

export const HISTORY_UNITS: HistoryUnit[] = [
  { group: 'EESU', id: 'panika', name: 'Panika Hub', label: 'Panika' },
  { group: 'EESU', id: 'hatchery', name: 'Hatchery', label: 'Hatchery' },
  { group: 'FMU', id: 'avr', name: 'AVR', label: 'AVR', section: 'PVMS' },
  { group: 'FMU', id: 'smog', name: 'Smog Hall', label: 'Smog Hall', section: 'PVMS' },
  { group: 'FMU', id: 'mesc', name: 'MESC', label: 'MESC', section: 'PVMS' },
  { group: 'FMU', id: 'tsac', name: 'TSAC', label: 'TSAC', section: 'PVMS' },
  { group: 'FMU', id: 'hostel', name: 'Hostel', label: 'Hostel', section: 'PVMS' },
  { group: 'FMU', id: 'staff-house', name: 'Staff House', label: 'Staff House', section: 'CLRSS' },
  { group: 'FMU', id: 'dormitory', name: 'Dormitory', label: 'Dormitory', section: 'CLRSS' },
  { group: 'FMU', id: 'vendors', name: 'Vendors', label: 'Vendors', section: 'CLRSS' },
]

const today = toISO(new Date())
const when = (offset: number, hhmm: string) => `${addDays(today, offset)}T${hhmm}`

let receiptNo = 0
const hatcheryNo: Record<string, number> = {}
const out: HistoryTransaction[] = []

type Base = { at: string; customer: string; payment: PaymentMethod; staff: string }
const statusFor = (p: PaymentMethod) => (p === 'Salary Deduction' ? { statusLabel: 'Charged', statusTone: 'amber' as const } : { statusLabel: 'Paid', statusTone: 'green' as const })
const refFor = (p: PaymentMethod) => (p === 'GCash' ? String(4500000000 + Math.floor(receiptNo * 7919)).slice(0, 10) : undefined)

function receipt(b: Base, unitId: string, group: 'EESU' | 'FMU', unitName: string, details: string, line: { label: string; sub: string }, amount: number, breakdownTitle = 'Items purchased') {
  receiptNo += 1
  out.push({ id: `R-${String(receiptNo).padStart(4, '0')}`, ...b, group, unitId, unitName, details, amount, kind: 'receipt', ...statusFor(b.payment), breakdownTitle, lines: [{ ...line, amount }], discount: 0, reference: refFor(b.payment) })
}

function record(b: Base, unitId: string, group: 'EESU' | 'FMU', unitName: string, details: string, line: { label: string; sub: string }, amount: number, breakdownTitle: string, status: Pick<HistoryTransaction, 'statusLabel' | 'statusTone'> = { statusLabel: 'Recorded', statusTone: 'green' }) {
  receiptNo += 1
  out.push({ id: `R-${String(receiptNo).padStart(4, '0')}`, ...b, group, unitId, unitName, details, amount, kind: 'record', ...status, breakdownTitle, lines: [{ ...line, amount }], discount: 0 })
}

function harvest(b: Base, item: string, qty: number, price: number) {
  const key = b.at.slice(2, 4) + b.at.slice(5, 7)
  hatcheryNo[key] = (hatcheryNo[key] ?? 0) + 1
  const amount = qty * price
  out.push({
    id: `H-${key}-${String(hatcheryNo[key]).padStart(2, '0')}`,
    ...b,
    group: 'EESU',
    unitId: 'hatchery',
    unitName: 'Hatchery',
    details: `${item} · ${qty} kg`,
    amount,
    kind: 'record',
    statusLabel: 'Recorded',
    statusTone: 'green',
    breakdownTitle: 'Harvest breakdown',
    lines: [{ label: `${item} · ${qty} kg`, sub: `${qty} kg × ₱${price.toFixed(2)} / kg`, amount }],
    discount: 0,
  })
}

const A = 'Ana Cruz'
const L = 'Leo Ramos'
const M = 'Mia Lopez'

// Oldest first, so the numbers count upward. Dates are relative to today so the history always has something to show.
harvest({ at: when(-27, '09:15'), customer: 'Ben Torres', payment: 'GCash', staff: A }, 'Fresh Tilapia', 4, 150)
receipt({ at: when(-24, '13:20'), customer: 'Lara Gomez', payment: 'Cash', staff: L }, 'panika', 'EESU', 'Panika Hub', 'Varsity Jacket / Black M', { label: 'Varsity Jacket', sub: 'Black · M · ×1' }, 1190)
harvest({ at: when(-21, '14:05'), customer: 'Rosa Flores', payment: 'Cash', staff: L }, 'Fresh Tilapia', 10, 150)
record({ at: when(-20, '09:30'), customer: 'Rosa Flores', payment: 'Cash', staff: A }, 'vendors', 'FMU', 'Vendors', 'Stall 07 / Rental payment', { label: 'Stall 07 · Rent & utilities', sub: '1 month × ₱1,200.00' }, 1200, 'Billing breakdown')
harvest({ at: when(-18, '10:40'), customer: 'Dina Ramos', payment: 'GCash', staff: M }, 'Fresh Tilapia', 10, 150)
record({ at: when(-17, '15:10'), customer: 'Dr. Maria Santos', payment: 'Cash', staff: M }, 'avr', 'FMU', 'AVR', 'Audio Visual Room / 4 hours', { label: 'Audio Visual Room · 4 hours', sub: '4 hours × ₱500.00 / hour' }, 2000, 'Booking breakdown')
harvest({ at: when(-14, '08:50'), customer: 'Carlo Mendoza', payment: 'Cash', staff: A }, 'Fresh Tilapia', 11, 150)
receipt({ at: when(-12, '11:05'), customer: 'Elena Dela Cruz', payment: 'Salary Deduction', staff: M }, 'panika', 'EESU', 'Panika Hub', 'Varsity Jacket / Green-cream M', { label: 'Varsity Jacket', sub: 'Green/cream · M · ×1' }, 1290)
harvest({ at: when(-11, '09:20'), customer: 'Maria Santos', payment: 'Cash', staff: L }, 'Fresh Tilapia', 42, 150)
record({ at: when(-10, '16:00'), customer: 'Juan Miguel Dela Cruz', payment: 'Cash', staff: L }, 'dormitory', 'FMU', 'Dormitory', '104 / Bed B · 1 month', { label: '104 / Bed B · 1 month', sub: '1 month × ₱1,500.00' }, 1500, 'Rental breakdown')
harvest({ at: when(-9, '10:30'), customer: 'Mark Rivera', payment: 'GCash', staff: L }, 'Fresh Tilapia', 11, 150)
record({ at: when(-8, '09:45'), customer: 'Prof. Juan Reyes', payment: 'GCash', staff: A }, 'smog', 'FMU', 'Smog Hall', 'Smog Hall / 2 days', { label: 'Smog Hall · 2 days', sub: '2 days × ₱3,500.00 / day' }, 7000, 'Booking breakdown')
harvest({ at: when(-6, '13:10'), customer: 'Paolo Garcia', payment: 'Cash', staff: A }, 'Fresh Tilapia', 15, 150)
receipt({ at: when(-5, '10:15'), customer: 'Sam Villanueva', payment: 'GCash', staff: A }, 'panika', 'EESU', 'Panika Hub', 'Varsity Jacket / Multicolor XS', { label: 'Varsity Jacket', sub: 'Multicolor · XS · ×1' }, 1450)
record({ at: when(-4, '11:30'), customer: 'Hector Salazar', payment: 'Salary Deduction', staff: M }, 'staff-house', 'FMU', 'Staff House', 'Staff House 02 / Accommodation', { label: 'Staff House 02 · 1 month', sub: '1 month × ₱1,000.00 monthly rate' }, 1000, 'Deduction breakdown', { statusLabel: 'Queued', statusTone: 'amber' })
harvest({ at: when(-3, '09:00'), customer: 'Ian Dumpal Delfin', payment: 'GCash', staff: L }, 'Fresh Tilapia', 18, 150)

// today
harvest({ at: when(0, '09:02'), customer: 'Ben Torres', payment: 'GCash', staff: L }, 'Tilapia Fingerlings', 3, 100)
receipt({ at: when(0, '09:05'), customer: 'Mark Rivera', payment: 'Salary Deduction', staff: A }, 'panika', 'EESU', 'Panika Hub', 'Varsity Jacket / Multicolor M', { label: 'Varsity Jacket', sub: 'Multicolor · M · ×1' }, 1450)
record({ at: when(0, '09:18'), customer: 'Rosa Flores', payment: 'Cash', staff: A }, 'vendors', 'FMU', 'Vendors', 'Stall 07 / Rental payment', { label: 'Stall 07 · Rent & utilities', sub: '1 month × ₱1,200.00' }, 1200, 'Billing breakdown')
record({ at: when(0, '09:41'), customer: 'Carlo Mendoza', payment: 'Cash', staff: L }, 'dormitory', 'FMU', 'Dormitory', 'Bed 6-12 / Monthly payment', { label: 'Bed 6-12 · 1 month', sub: '1 month × ₱1,500.00' }, 1500, 'Rental breakdown')
record({ at: when(0, '09:58'), customer: 'Elena Dela Cruz', payment: 'Salary Deduction', staff: M }, 'staff-house', 'FMU', 'Staff House', 'Staff House 03 / Accommodation', { label: 'Staff House 03 · 1 month', sub: '1 month × ₱1,000.00 monthly rate' }, 1000, 'Deduction breakdown', { statusLabel: 'Queued', statusTone: 'amber' })
record({ at: when(0, '10:15'), customer: 'Paolo Garcia', payment: 'GCash', staff: M }, 'hostel', 'FMU', 'Hostel', 'Twin Room 101 / 1 night', { label: 'Twin Room 101 · 1 night', sub: '1 night × ₱1,500.00' }, 1500, 'Booking breakdown')
harvest({ at: when(0, '10:28'), customer: 'Juan Reyes', payment: 'Cash', staff: L }, 'Fresh Tilapia', 2, 150)
receipt({ at: when(0, '10:42'), customer: 'Maria Santos', payment: 'GCash', staff: A }, 'panika', 'EESU', 'Panika Hub', 'Varsity Jacket / Multicolor L', { label: 'Varsity Jacket', sub: 'Multicolor · L · ×1' }, 1450)

export const mockHistory: HistoryTransaction[] = out