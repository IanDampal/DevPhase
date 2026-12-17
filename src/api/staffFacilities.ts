// MOCK facility booking API (FMU). Later, replace the bodies with fetch() calls to your Express API.
import { findConflict } from '../lib/availability'
import { findCustomer } from '../lib/txn'
import { mockSections } from '../mocks/facilities'
import { addTxn, db, save } from '../mocks/staffDb'
import type { Booking, BookingInput, Facility, FmuSection, NewFacilityInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// The shared mock database (mocks/staffDb.ts) keeps facilities and bookings. The real backend keeps them in the database.
const facilitiesOf = () => db().facilities
const bookingsOf = () => db().bookings
let counter = 100

// Later: GET /api/staff/fmu/sections
export async function getSections(): Promise<FmuSection[]> {
  await delay(150)
  return mockSections
}

// Later: GET /api/staff/fmu/facilities
export async function getFacilities(): Promise<Facility[]> {
  await delay(200)
  return [...facilitiesOf()]
}

// Later: POST /api/staff/fmu/facilities
export async function createFacility(input: NewFacilityInput): Promise<Facility> {
  await delay(400)
  const label = input.label.trim()
  if (!input.name.trim()) throw new Error('Please enter the facility name.')
  if (!label) throw new Error('Please enter a short pill label.')
  if (facilitiesOf().some((f) => f.sectionId === input.sectionId && f.label.toLowerCase() === label.toLowerCase())) {
    throw new Error(`There is already a "${label}" pill in this section.`)
  }
  if (!(input.capacity > 0)) throw new Error('Max capacity must be more than 0.')
  if (!(input.rate >= 0)) throw new Error('Please enter a valid rate.')
  counter += 1
  const created: Facility = { id: `fac-${counter}`, sectionId: input.sectionId, label, name: input.name.trim(), type: input.type, capacity: input.capacity, rate: input.rate, rateUnit: input.rateUnit, rooms: [input.name.trim()] }
  facilitiesOf().push(created)
  save()
  return created
}

// Later: GET /api/staff/fmu/facilities/:id/bookings
export async function getBookings(facilityId: string): Promise<Booking[]> {
  await delay(250)
  return bookingsOf().filter((b) => b.facilityId === facilityId)
}

// Later: POST /api/staff/fmu/bookings. The backend must check for clashes again, since two staff may save at the same time.
export async function submitBooking(input: BookingInput): Promise<Booking> {
  await delay(450)
  const facility = facilitiesOf().find((f) => f.id === input.facilityId)
  if (!facility) throw new Error('That facility no longer exists.')
  if (!facility.rooms.includes(input.room)) throw new Error('Please choose a room.')
  if (!input.customer.trim()) throw new Error('Please enter the customer or organizer name.')
  if (!(input.qty > 0)) throw new Error('Quantity must be more than 0.')
  if (!(input.fee > 0)) throw new Error('Please enter the total fee.')
  const clash = findConflict(facility, bookingsOf().filter((b) => b.facilityId === facility.id), input)
  if (clash) throw new Error(clash)
  counter += 1
  const saved: Booking = { ...input, id: `b-${counter}`, customer: input.customer.trim() }
  bookingsOf().push(saved)
  const word = facility.rateUnit === 'hour' ? 'hour' : facility.rateUnit === 'night' ? 'night' : 'day'
  const unitText = `${input.qty} ${word}${input.qty === 1 ? '' : 's'}`
  addTxn({
    unitId: facility.id,
    customer: saved.customer,
    customerId: findCustomer(db(), saved.customer)?.id,
    payment: input.payment === 'Credit' ? 'Unpaid' : 'Cash',
    reference: input.payment === 'Cash' ? input.reference?.trim() || undefined : undefined,
    amount: input.fee,
    kind: 'record',
    details: `${input.room} / ${unitText}${input.addOns?.length ? ` + ${input.addOns.join(', ')}` : ''}`,
    qty: input.qty,
    lines: [{ label: `${input.room} · ${unitText}`, sub: `${unitText} × ₱${(input.fee / input.qty).toFixed(2)} / ${word}`, amount: input.fee }],
  })
  save()
  return saved
}