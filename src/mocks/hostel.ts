import type { MonthAvailability, Space } from '../types'

export const mockSpaces: Space[] = [
  { id: 1, name: 'Standard double room', kind: 'hostel', detail: 'Hostel · Fan room', capacity: '2 guests', price: 850, unit: 'night', units: 6 },
  { id: 2, name: 'Deluxe twin room', kind: 'hostel', detail: 'Hostel · Air-conditioned', capacity: '2 guests', price: 1200, unit: 'night', units: 4 },
  { id: 3, name: 'Family room', kind: 'hostel', detail: 'Hostel · Air-conditioned', capacity: '5 guests', price: 1800, unit: 'night', units: 2 },
  { id: 4, name: 'Training hall', kind: 'training', detail: 'Training facility · Seats 100', capacity: '100 pax', price: 5000, unit: 'day', units: 1, hours: '8 AM–5 PM' },
  { id: 5, name: 'Audio Visual Room', kind: 'event', detail: 'Event facility · Projector included', capacity: '60 pax', price: 3500, unit: 'day', units: 1, hours: '8 AM–5 PM' },
]

// Repeatable fake numbers so the calendar shows a mix of colors.
function pseudo(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function buildMockMonth(year: number, month0: number): MonthAvailability {
  const result: MonthAvailability = {}
  const days = new Date(year, month0 + 1, 0).getDate()
  for (let d = 1; d <= days; d++) {
    const key = `${year}-${pad(month0 + 1)}-${pad(d)}`
    result[key] = {}
    for (const s of mockSpaces) {
      const seed = year * 1000 + (month0 + 1) * 50 + d + s.id * 7.3
      const r = pseudo(seed)
      let booked = 0
      if (r > 0.8) booked = s.units
      else if (r > 0.45) booked = s.units === 1 ? 1 : Math.max(1, Math.floor(pseudo(seed + 1) * s.units))
      result[key][s.id] = Math.min(booked, s.units)
    }
  }
  return result
}