import type { Booking, AvailabilityStatus, Facility } from '../types'
import { formatDate } from './dateRange'
import { addDays, diffDays } from './staffFormat'

export const HOURS_PER_DAY = 10 // bookable hours in one day, for facilities rented by the hour

type Span = Pick<Booking, 'checkIn' | 'checkOut'>

// How many nights / days a stay counts for. Nights: 21 -> 23 is 2 nights. Days: 21 -> 23 is 3 days (both ends count).
export function spanCount(rateUnit: Facility['rateUnit'], checkIn: string, checkOut: string) {
  const diff = diffDays(checkIn, checkOut)
  return rateUnit === 'night' ? Math.max(1, diff) : Math.max(1, diff + 1)
}

// Every calendar day a booking uses. A night stay does not use its check-out day. Hourly bookings use one day.
export function bookingDates(f: Facility, b: Span): string[] {
  if (f.rateUnit === 'hour') return [b.checkIn]
  return Array.from({ length: spanCount(f.rateUnit, b.checkIn, b.checkOut) }, (_, i) => addDays(b.checkIn, i))
}

export function bookingsOn(f: Facility, bookings: Booking[], iso: string) {
  return bookings.filter((b) => bookingDates(f, b).includes(iso))
}

export function dayStatus(f: Facility, bookings: Booking[], iso: string): AvailabilityStatus {
  const on = bookingsOn(f, bookings, iso)
  if (on.length === 0) return 'available'
  const used = on.reduce((sum, b) => sum + (f.rateUnit === 'hour' ? b.qty / HOURS_PER_DAY : 1), 0)
  return used >= f.rooms.length ? 'full' : 'partial'
}

// Returns a message when the new booking clashes with an existing one, otherwise null.
export function findConflict(f: Facility, bookings: Booking[], next: Span & { room: string; qty: number }): string | null {
  for (const iso of bookingDates(f, next)) {
    const sameRoom = bookings.filter((b) => b.room === next.room && bookingDates(f, b).includes(iso))
    if (f.rateUnit === 'hour') {
      const used = sameRoom.reduce((sum, b) => sum + b.qty, 0)
      if (used + next.qty > HOURS_PER_DAY) {
        return `${next.room} only has ${Math.max(0, HOURS_PER_DAY - used)} open hour(s) on ${formatDate(iso)}.`
      }
    } else if (sameRoom.length > 0) {
      return `${next.room} is already booked on ${formatDate(iso)}.`
    }
  }
  return null
}
