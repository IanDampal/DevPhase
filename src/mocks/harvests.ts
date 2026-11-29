import type { HarvestFeed } from '../types'

// Fake data. Later the EDRMO Administrator posts these announcements (use case: Post Hatchery Announcements).
export const mockHarvestFeed: HarvestFeed = {
  updatedAt: new Date().toISOString(),
  harvests: [
    { id: 1, name: 'Fresh tilapia', status: 'available', batchCode: 'HT-1119', harvestedAt: '2026-11-19', price: 120, unit: 'kg', quantity: 24 },
    { id: 2, name: 'Fresh catfish', status: 'limited', batchCode: 'CF-1119', harvestedAt: '2026-11-19', price: 150, unit: 'kg', quantity: 8 },
    { id: 3, name: 'Tilapia fingerlings', status: 'available', batchCode: 'TF-1118', harvestedAt: null, note: 'For pond stocking', price: 2.5, unit: 'piece', quantity: 300 },
    { id: 4, name: 'Bangus', status: 'in_production', batchCode: 'BG-1201', harvestedAt: null, note: 'Still in production', price: null, unit: 'piece', quantity: null },
  ],
}