import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { HarvestAnnouncement, HatcheryItem } from '../types'

export const mockHatcheryItems: HatcheryItem[] = [
  { id: 1, name: 'Grow-out Tilapia (Medium)', code: 'GO-261-01', category: 'Grow-out', unit: 'kg', stock: 18, price: 150, limitedAt: 20 },
  { id: 2, name: 'Grow-out Tilapia (Small)', code: 'GO-261-02', category: 'Grow-out', unit: 'kg', stock: 130, price: 130, limitedAt: 20 },
  { id: 3, name: 'Grow-out Tilapia (Large)', code: 'GO-261-03', category: 'Grow-out', unit: 'kg', stock: 45, price: 170, limitedAt: 20 },
  { id: 4, name: 'Grow-out Tilapia (Jumbo)', code: 'GO-261-04', category: 'Grow-out', unit: 'kg', stock: 0, price: 190, limitedAt: 10 },
]

// Placed relative to today so there is always an upcoming harvest to show.
export const mockAnnouncements: HarvestAnnouncement[] = [
  { id: 1, itemId: 1, itemName: 'Grow-out Tilapia (Medium)', date: addDays(toISO(new Date()), 7), yieldQty: 80, yieldUnit: 'kg', note: 'Fresh pond harvest available starting 7:00 AM at the Hatchery outlet.' },
]
