import { buildMockMonth, mockSpaces } from '../mocks/hostel'
import type { MonthAvailability, Space } from '../types'

// MOCK. Later: fetch('/api/spaces') from your Express API.
export async function getSpaces(): Promise<Space[]> {
  await new Promise((r) => setTimeout(r, 200))
  return mockSpaces
}

// MOCK. Later: fetch(`/api/availability?year=${year}&month=${month0 + 1}`)
export async function getMonthAvailability(year: number, month0: number): Promise<MonthAvailability> {
  await new Promise((r) => setTimeout(r, 200))
  return buildMockMonth(year, month0)
}