import { toISO } from '../lib/dateRange'
import type { HarvestEntry, LogProduct } from '../types'

const today = toISO(new Date())

// Products each "sales figure logging" enterprise can pick from. An enterprise that is not listed types its product by hand.
export const mockLogProducts: Record<string, LogProduct[]> = {
  hatchery: [
    { id: 21, name: 'Fresh Tilapia', unit: 'kg', price: 150 },
    { id: 22, name: 'Fingerlings', unit: 'kg', price: 100 },
  ],
}

let n = 0
function entry(customer: string, product: string, qty: number, amount: number): HarvestEntry {
  n += 1
  return { id: `h-${n}`, date: today, customer, product, qty, unit: 'kg', amount }
}

// Older entries have no payment recorded yet, so the table shows "--" for them.
export const mockHarvestEntries: Record<string, HarvestEntry[]> = {
  hatchery: [
    entry('Maria Santos', 'Fresh Tilapia', 42, 6300),
    entry('Juan Reyes', 'Fresh Tilapia', 30, 4500),
    entry('Paolo Garcia', 'Fingerlings', 40, 4000),
    entry('Elena Dela Cruz', 'Fresh Tilapia', 20, 2000),
    entry('Carlo Mendoza', 'Fresh Tilapia', 11, 1650),
    entry('Ian Dumpal Delfin', 'Fresh Tilapia', 11, 1650),
  ],
}