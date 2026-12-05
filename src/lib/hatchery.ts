import type { HatcheryItem, HatcheryStatus, HatcheryUnit } from '../types'

export const HATCHERY_UNITS: HatcheryUnit[] = ['kg', 'Tray', 'Bag']
export const HATCHERY_CATEGORIES = ['Fresh Harvest', 'Fingerlings', 'Eggs', 'Feeds']

// When an item turns "Limited", by unit. (The wireframe has no field for it, so it comes from the unit.)
export const DEFAULT_LIMITED_AT: Record<HatcheryUnit, number> = { kg: 20, Tray: 5, Bag: 5 }

export function hatcheryStatus(i: Pick<HatcheryItem, 'stock' | 'limitedAt'>): HatcheryStatus {
  if (i.stock <= 0) return 'sold-out'
  if (i.stock <= i.limitedAt) return 'limited'
  return 'available'
}

// Feeds are counted apart from the things the hatchery harvests and sells.
export const isFeed = (i: Pick<HatcheryItem, 'category'>) => i.category === 'Feeds'

// "148 kg / 22 Trays": total units per unit type, in kg, Tray, Bag order. Types with nothing are left out.
export function totalsText(items: HatcheryItem[]) {
  return HATCHERY_UNITS.map((u) => {
    const n = items.filter((i) => i.unit === u).reduce((sum, i) => sum + i.stock, 0)
    return n > 0 ? `${n.toLocaleString('en-US')} ${u}${u !== 'kg' && n !== 1 ? 's' : ''}` : ''
  })
    .filter(Boolean)
    .join(' / ')
}