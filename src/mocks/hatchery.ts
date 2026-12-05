import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { HarvestAnnouncement, HatcheryItem } from '../types'

export const mockHatcheryItems: HatcheryItem[] = [
  { id: 1, name: 'Fresh Tilapia', code: 'FT-261-01', category: 'Fresh Harvest', unit: 'kg', stock: 18, price: 150, limitedAt: 20 },
  { id: 2, name: 'Tilapia Fingerlings', code: 'TF-261-02', category: 'Fingerlings', unit: 'kg', stock: 130, price: 100, limitedAt: 20 },
  { id: 3, name: 'Free-Range Eggs', code: 'EG-261-03', category: 'Eggs', unit: 'Tray', stock: 22, price: 220, limitedAt: 5 },
  { id: 4, name: 'Starter Feeds', code: 'SF-261-04', category: 'Feeds', unit: 'Bag', stock: 0, price: 950, limitedAt: 5 },
  { id: 5, name: 'Grower Feeds', code: 'GF-261-05', category: 'Feeds', unit: 'Bag', stock: 2, price: 1100, limitedAt: 5 },
  { id: 6, name: 'Finisher Feeds', code: 'FF-261-06', category: 'Feeds', unit: 'Bag', stock: 18, price: 1200, limitedAt: 5 },
]

// Placed relative to today so there is always an upcoming harvest to show.
export const mockAnnouncements: HarvestAnnouncement[] = [
  { id: 1, itemId: 1, itemName: 'Fresh Tilapia', date: addDays(toISO(new Date()), 7), yieldQty: 80, yieldUnit: 'kg', note: 'Fresh pond harvest available starting 7:00 AM at the Hatchery outlet.' },
]