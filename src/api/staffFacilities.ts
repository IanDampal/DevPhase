// MOCK facility booking API (FMU). Later, replace the bodies with fetch() calls to your Express API.
import { findConflict } from '../lib/availability'
import { mockBookings, mockFacilities, mockSections } from '../mocks/facilities'
import type { Booking, BookingInput, Facility, FmuSection, NewFacilityInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// The mock keeps new facilities and bookings here while the page is open. The real backend keeps them in the database.
const facilities: Facility[] = [...mockFacilities]
const bookings: Booking[] = [...mockBookings]
let counter = 100

// Later: GET /api/staff/fmu/sections
export async function getSections(): Promise<FmuSection[]> {
  await delay(150)
  return mockSections
}

// Later: GET /api/staff/fmu/facilities
export async function getFacilities(): Promise<Facility[]> {
  await delay(200)
  return [...facilities]
}

// Later: POST /api/staff/fmu/facilities
export async function createFacility(input: NewFacilityInput): Promise<Facility> {
  await delay(400)
  const label = input.label.trim()
  if (!input.name.trim()) throw new Error('Please enter the facility name.')
  if (!label) throw new Error('Please enter a short pill label.')
  if (facilities.some((f) => f.sectionId === input.sectionId && f.label.toLowerCase() === label.toLowerCase())) {
    throw new Error(`There is already a "${label}" pill in this section.`)
  }
  if (!(input.capacity > 0)) throw new Error('Max capacity must be more than 0.')
  if (!(input.rate >= 0)) throw new Error('Please enter a valid rate.')
  counter += 1
  const created: Facility = { id: `fac-${counter}`, sectionId: input.sectionId, label, name: input.name.trim(), type: input.type, capacity: input.capacity, rate: input.rate, rateUnit: input.rateUnit, rooms: [input.name.trim()] }
  facilities.push(created)
  return created
}

// Later: GET /api/staff/fmu/facilities/:id/bookings
export async function getBookings(facilityId: string): Promise<Booking[]> {
  await delay(250)
  return bookings.filter((b) => b.facilityId === facilityId)
}

// Later: POST /api/staff/fmu/bookings. The backend must check for clashes again, since two staff may save at the same time.
export async function submitBooking(input: BookingInput): Promise<Booking> {
  await delay(450)
  const facility = facilities.find((f) => f.id === input.facilityId)
  if (!facility) throw new Error('That facility no longer exists.')
  if (!facility.rooms.includes(input.room)) throw new Error('Please choose a room.')
  if (!input.customer.trim()) throw new Error('Please enter the customer or organizer name.')
  if (!(input.qty > 0)) throw new Error('Quantity must be more than 0.')
  if (!(input.fee > 0)) throw new Error('Please enter the total fee.')
  const clash = findConflict(facility, bookings.filter((b) => b.facilityId === facility.id), input)
  if (clash) throw new Error(clash)
  counter += 1
  const saved: Booking = { ...input, id: `b-${counter}`, customer: input.customer.trim() }
  bookings.push(saved)
  return saved
}