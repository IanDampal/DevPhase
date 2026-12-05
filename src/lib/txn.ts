// Helpers that turn the shared transaction list (mocks/staffDb.ts) into what each staff screen needs.
import { mockSections } from '../mocks/facilities'
import type { CustomerSeed } from '../mocks/customers'
import type { Db, Txn } from '../mocks/staffDb'
import type { CustomerPurchase, CustomerUnit, HistoryTransaction, HistoryUnit, StaffCustomer } from '../types'

// Money that has actually come in (or is queued for payroll). "Billed" and "Unpaid" are not collected yet.
export const isSettled = (p: Txn['payment']) => p === 'Cash' || p === 'GCash' || p === 'Salary Deduction'

export const CUSTOMER_UNIT: Record<string, CustomerUnit> = {
  panika: 'Panika',
  hatchery: 'Hatchery',
  hostel: 'Hostel',
  dormitory: 'Dormitory',
  'staff-house': 'Staff House',
  vendors: 'Vendors',
}

export const dateOf = (at: string) => at.slice(0, 10)

// The units shown in the History and Reports filters: both enterprises, then every facility and lodging unit.
export function unitList(db: Db): HistoryUnit[] {
  const section = (id: string) => mockSections.find((s) => s.id === id)?.label ?? id.toUpperCase()
  return [
    { group: 'EESU', id: 'panika', name: 'Panika Hub', label: 'Panika' },
    { group: 'EESU', id: 'hatchery', name: 'Hatchery', label: 'Hatchery' },
    ...db.facilities.map((f): HistoryUnit => ({ group: 'FMU', id: f.id, name: f.label, label: f.label, section: section(f.sectionId) })),
    ...db.lodgingUnits.map((u): HistoryUnit => ({ group: 'FMU', id: u.id, name: u.label, label: u.label, section: section(u.sectionId) })),
  ]
}

const BREAKDOWN: Record<string, string> = {
  panika: 'Items purchased',
  hatchery: 'Harvest breakdown',
  dormitory: 'Rental breakdown',
  'staff-house': 'Deduction breakdown',
  vendors: 'Billing breakdown',
}

export function toHistory(t: Txn, units: HistoryUnit[]): HistoryTransaction {
  const unit = units.find((u) => u.id === t.unitId)
  const amber = { statusTone: 'amber' as const }
  const green = { statusTone: 'green' as const }
  const status =
    t.payment === 'Salary Deduction'
      ? { statusLabel: t.status ?? (t.kind === 'receipt' ? 'Charged' : 'Queued'), ...amber }
      : t.payment === 'Billed'
        ? { statusLabel: 'Billed', ...amber }
        : t.payment === 'Unpaid'
          ? { statusLabel: 'Unpaid', ...amber }
          : { statusLabel: t.kind === 'receipt' ? 'Paid' : 'Recorded', ...green }
  return {
    id: t.id,
    at: t.at,
    group: unit?.group ?? 'FMU',
    unitId: t.unitId,
    unitName: unit?.name ?? t.unitId,
    details: t.details,
    customer: t.customer,
    payment: t.payment,
    amount: t.amount,
    staff: t.staff,
    kind: t.kind,
    ...status,
    breakdownTitle: BREAKDOWN[t.unitId] ?? 'Booking breakdown',
    lines: t.lines.map((l) => ({ label: l.label, sub: l.sub, amount: l.amount })),
    discount: 0,
    reference: t.reference,
  }
}

// A customer's purchases (newest first). Only the six IGP units count, and only money that was collected.
export function purchasesOf(db: Db, customerId: string): CustomerPurchase[] {
  return db.txns
    .filter((t) => t.customerId === customerId && CUSTOMER_UNIT[t.unitId] && isSettled(t.payment))
    .map((t): CustomerPurchase => ({ id: t.id, at: t.at, unit: CUSTOMER_UNIT[t.unitId], items: t.details, qty: t.qty, payment: t.payment as CustomerPurchase['payment'], amount: t.amount, tag: t.tag ?? 'Purchase' }))
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}

export function buildCustomer(c: CustomerSeed, list: CustomerPurchase[]): StaffCustomer {
  const counts = new Map<CustomerUnit, number>()
  list.forEach((p) => counts.set(p.unit, (counts.get(p.unit) ?? 0) + 1))
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  return { ...c, igpUnit: top ?? '', purchases: list.length, lastPurchase: list[0]?.at ?? '', totalSpent: list.reduce((s, p) => s + p.amount, 0) }
}

// Matches the name or ID typed at the counter to a registered customer.
export function findCustomer(db: Db, name: string, idNumber?: string): CustomerSeed | undefined {
  const id = idNumber?.trim().toLowerCase()
  const n = name.trim().toLowerCase()
  return db.customers.find((c) => (id && c.idNumber.toLowerCase() === id) || (n && c.name.toLowerCase() === n))
}