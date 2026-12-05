import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { CustomerPurchase, CustomerType, CustomerUnit, PaymentMethod, PurchaseTag, StaffCustomer } from '../types'

const today = toISO(new Date())
const rel = (offset: number, hhmm: string) => `${addDays(today, offset)}T${hhmm}`

type Seed = Omit<StaffCustomer, 'igpUnit' | 'purchases' | 'lastPurchase' | 'totalSpent'>
const person = (n: number, name: string, type: CustomerType, idNumber: string, status: 'Active' | 'Inactive', daysAgo: number): Seed => ({
  id: `CUS-${String(n).padStart(6, '0')}`,
  name,
  type,
  idNumber,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@email.com`,
  mobile: `09${String(170000000 + n * 7351).slice(0, 9)}`.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3'),
  status,
  registeredAt: addDays(today, -daysAgo),
})

export const mockCustomers: Seed[] = [
  person(1248, 'Maria Santos', 'University Employee', 'EMP-00412', 'Active', 400),
  person(1267, 'Juan Dela Cruz', 'Student', '2024-01267', 'Active', 12),
  person(1246, 'Ana Reyes', 'Student', '2023-01246', 'Active', 300),
  person(1245, 'Carlo Mendoza', 'Student', '2025-01245', 'Active', 250),
  person(1244, 'Patricia Lim', 'University Employee', 'EMP-00287', 'Active', 520),
  person(1243, 'Mark Villanueva', 'External / Vendor', 'VEN-0143', 'Active', 480),
  person(1242, 'Rosa Flores', 'External / Vendor', 'VEN-0107', 'Active', 600),
  person(1241, 'Dina Ramos', 'Student', '2022-01241', 'Inactive', 700),
  person(1240, 'Hector Salazar', 'University Employee', 'EMP-00198', 'Active', 650),
  person(1239, 'Elena Dela Cruz', 'University Employee', 'EMP-00356', 'Active', 330),
  person(1238, 'Paolo Garcia', 'Student', '2024-01238', 'Active', 40),
  person(1237, 'Sam Villanueva', 'Student', '2021-01237', 'Inactive', 900),
  person(1236, 'Lara Gomez', 'Student', '2025-01236', 'Active', 20),
  person(1235, 'Ben Torres', 'External / Vendor', 'VEN-0121', 'Active', 150),
]

let txn = 8000
const nextTxn = () => `TXN-${String(++txn).padStart(6, '0')}`

const P = (at: string, unit: CustomerUnit, items: string, qty: number, payment: PaymentMethod, amount: number, id: string, tag: PurchaseTag = 'Purchase'): CustomerPurchase => ({ id, at, unit, items, qty, payment, amount, tag })

// Maria Santos: the same 12 purchases as in the wireframe.
const maria: CustomerPurchase[] = [
  P('2026-11-17T10:42', 'Panika', '3 meal coupons', 3, 'Cash', 450, 'TXN-008642', 'Coupon event'),
  P('2026-11-15T14:18', 'Hatchery', '20 trays of eggs', 20, 'GCash', 1200, 'TXN-008501'),
  P('2026-11-12T09:05', 'Staff House', 'Recognition award', 1, 'Salary Deduction', 800, 'TXN-008224', 'Award'),
  P('2026-10-28T11:20', 'Hostel', 'Room accommodation', 1, 'Cash', 600, 'TXN-007915'),
  P('2026-10-09T15:45', 'Dormitory', 'Dormitory rental', 1, 'GCash', 500, 'TXN-007602'),
  P('2026-09-22T09:30', 'Staff House', 'Monthly lodging payment', 1, 'Salary Deduction', 1000, 'TXN-007281'),
  P('2026-08-18T12:10', 'Vendors', 'Stall service payment', 1, 'Cash', 350, 'TXN-006835'),
  P('2026-07-24T10:15', 'Panika', '3 meal coupons', 3, 'Cash', 450, 'TXN-006304'),
  P('2026-06-11T08:30', 'Hatchery', 'Hatchery produce', 4, 'Cash', 400, 'TXN-005716'),
  P('2026-05-07T13:25', 'Dormitory', 'Dormitory rental', 1, 'GCash', 500, 'TXN-004928'),
  P('2026-03-19T16:05', 'Hostel', 'Room accommodation', 1, 'Cash', 700, 'TXN-003804'),
  P('2026-01-23T11:40', 'Vendors', 'Stall service payment', 1, 'Cash', 500, 'TXN-002145'),
]

const TEMPLATES: Record<CustomerUnit, { items: string; qty: number; amount: number; payment: PaymentMethod }> = {
  Panika: { items: '3 meal coupons', qty: 3, amount: 450, payment: 'Cash' },
  Hatchery: { items: '5 trays of eggs', qty: 5, amount: 300, payment: 'GCash' },
  Hostel: { items: 'Room accommodation', qty: 1, amount: 600, payment: 'Cash' },
  Dormitory: { items: 'Dormitory rental', qty: 1, amount: 500, payment: 'GCash' },
  'Staff House': { items: 'Monthly lodging payment', qty: 1, amount: 1000, payment: 'Salary Deduction' },
  Vendors: { items: 'Stall service payment', qty: 1, amount: 350, payment: 'Cash' },
}

// n purchases in one unit, newest `lastOffset` days ago and then about every 10 days further back.
function history(unit: CustomerUnit, n: number, lastOffset: number, scale = 1): CustomerPurchase[] {
  const t = TEMPLATES[unit]
  return Array.from({ length: n }, (_, i) => P(rel(-(lastOffset + i * 10), '10:30'), unit, t.items, t.qty, t.payment, t.amount * scale + (i % 3) * 50, nextTxn()))
}

export const purchaseStore: Record<string, CustomerPurchase[]> = {
  'CUS-001248': maria,
  'CUS-001267': history('Hatchery', 8, 16),
  'CUS-001246': history('Hostel', 6, 16),
  'CUS-001245': history('Dormitory', 4, 16),
  'CUS-001244': history('Staff House', 9, 17),
  'CUS-001243': history('Vendors', 3, 17),
  'CUS-001242': history('Vendors', 5, 3),
  'CUS-001241': history('Panika', 2, 200),
  'CUS-001240': history('Staff House', 7, 25),
  'CUS-001239': history('Staff House', 4, 1),
  'CUS-001238': history('Panika', 3, 9),
  'CUS-001237': history('Dormitory', 1, 260),
  'CUS-001236': history('Hatchery', 2, 5),
  'CUS-001235': history('Hatchery', 6, 12),
}

export const redeemedStore: Record<string, number[]> = {}