// MOCK. Reads the facilities and bookings that the Facilities Management Unit staff manage.
import { buildMonth, buildSpaces } from '../lib/catalog'
import { db } from '../mocks/staffDb'
import type { MonthAvailability, Space } from '../types'

// Later: fetch('/api/spaces') from your Express API.
export async function getSpaces(): Promise<Space[]> {
  await new Promise((r) => setTimeout(r, 200))
  return buildSpaces(db())
}

// Later: fetch(`/api/availability?year=${year}&month=${month0 + 1}`)
export async function getMonthAvailability(year: number, month0: number): Promise<MonthAvailability> {
  await new Promise((r) => setTimeout(r, 200))
  return buildMonth(db(), year, month0)
}
