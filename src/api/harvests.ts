import { mockHarvestFeed } from '../mocks/Harvests'
import type { HarvestFeed } from '../types'

// MOCK. Later: fetch('/api/harvests') from your Express API.
export async function getHarvests(): Promise<HarvestFeed> {
  await new Promise((r) => setTimeout(r, 300))
  return mockHarvestFeed
}