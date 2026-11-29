import type { Receipt } from '../types'

// Fake receipts. Later: sales + sale_items linked to the customer's account at the POS.
export const mockReceipts: Receipt[] = [
  {
    id: 1,
    code: 'PN-2026-1142',
    unit: 'panika',
    date: '2026-11-19T14:34:00',
    payment: 'Cash',
    lines: [
      { qty: 1, name: 'MSU-N Varsity Jacket', amount: 1250 },
      { qty: 1, name: 'Lanyard', amount: 150 },
    ],
    total: 1400,
  },
  {
    id: 2,
    code: 'HT-2026-0386',
    unit: 'hatchery',
    date: '2026-11-15T09:10:00',
    payment: 'GCash',
    lines: [
      { qty: 2, unit: 'kg', name: 'Fresh tilapia', amount: 240 },
      { qty: 1, unit: 'kg', name: 'Fresh catfish', amount: 150 },
    ],
    total: 390,
  },
  {
    id: 3,
    code: 'PN-2026-1098',
    unit: 'panika',
    date: '2026-11-12T11:06:00',
    payment: 'Salary Deduction',
    lines: [
      { qty: 2, name: 'MSU-N Polo Shirt', amount: 900 },
      { qty: 1, name: 'University Mug', amount: 250 },
    ],
    total: 1150,
  },
]