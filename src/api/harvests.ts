// MOCK. Reads the hatchery stock and harvest announcements that staff manage.
import { buildHarvests } from '../lib/catalog'
import { db } from '../mocks/staffDb'
import type { HarvestFeed } from '../types'

// Later: fetch('/api/harvests') from your Express API.
export async function getHarvests(): Promise<HarvestFeed> {
  await new Promise((r) => setTimeout(r, 300))
  return { updatedAt: new Date().toISOString(), harvests: buildHarvests(db()) }
}
