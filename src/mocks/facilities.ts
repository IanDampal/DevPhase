import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { Booking, Facility, FmuSection, SimplePayment } from '../types'

export const FMU_UNIT = { code: 'FMU', name: 'Facilities Management Unit' }

export const mockSections: FmuSection[] = [
  { id: 'pvms', label: 'PVMS', name: 'Property Venue Management Section (PVMS)', kind: 'facilities' },
  { id: 'clrss', label: 'CLRSS', name: 'Campus Lodging Residential Services Section (CLRSS)', kind: 'lodging' },
]

export const mockFacilities: Facility[] = [
  { id: 'avr', sectionId: 'pvms', label: 'AVR', name: 'Audio Visual Room', type: 'venue', capacity: 120, rate: 500, rateUnit: 'hour', rooms: ['Audio Visual Room'] },
  { id: 'sinag', sectionId: 'pvms', label: 'Sinag Hall', name: 'Sinag Hall', type: 'venue', capacity: 300, rate: 3500, rateUnit: 'day', rooms: ['Sinag Hall'] },
  { id: 'mesc', sectionId: 'pvms', label: 'MESC', name: 'MESC', type: 'venue', capacity: 200, rate: 3000, rateUnit: 'day', rooms: ['MESC'] },
  { id: 'tsac', sectionId: 'pvms', label: 'TSAC', name: 'TSAC', type: 'academic', capacity: 80, rate: 2500, rateUnit: 'day', rooms: ['TSAC'] },
  {
    id: 'hostel',
    sectionId: 'pvms',
    label: 'Hostel',
    name: 'Hostel',
    type: 'hostel',
    capacity: 40,
    rate: 1500,
    rateUnit: 'night',
    rooms: ['Twin Room 101', 'Twin Room 102', 'Family Room 201', 'Dormitory 301'],
  },
]

// Sample bookings, placed relative to today so the calendar always has dots to show.
const today = toISO(new Date())
const d = (offset: number) => addDays(today, offset)
let n = 0

function bk(facilityId: string, room: string, customer: string, from: number, to: number, qty: number, fee: number, payment: SimplePayment = 'Cash'): Booking {
  n += 1
  return { id: `b-${n}`, facilityId, room, customer, checkIn: d(from), checkOut: d(to), qty, fee, payment }
}

export const mockBookings: Booking[] = [
  // AVR is rented by the hour: 4 hours = partly booked, 10 hours = fully booked
  bk('avr', 'Audio Visual Room', 'Prof. Juan Reyes', 1, 1, 4, 2000),
  bk('avr', 'Audio Visual Room', 'CSM Student Council', 3, 3, 10, 5000, 'Cash'),
  bk('avr', 'Audio Visual Room', 'Elena Dela Cruz', 7, 7, 3, 1500),
  bk('sinag', 'Sinag Hall', 'Dr. Maria Santos', 2, 3, 2, 7000),
  bk('mesc', 'MESC', 'College of Fisheries', 4, 4, 1, 3000, 'Cash'),
  // Hostel: 2 of 4 rooms on the first night = partly booked, all 4 rooms five days from now = fully booked
  bk('hostel', 'Twin Room 101', 'Dr. Maria Santos', 1, 3, 2, 3000),
  bk('hostel', 'Twin Room 102', 'Elena Dela Cruz', 1, 2, 1, 1500, 'Cash'),
  bk('hostel', 'Twin Room 101', 'Paolo Garcia', 5, 6, 1, 1500),
  bk('hostel', 'Twin Room 102', 'Ian Dumpal Delfin', 5, 6, 1, 1500),
  bk('hostel', 'Family Room 201', 'Carlo Mendoza', 5, 6, 1, 1500, 'Cash'),
  bk('hostel', 'Dormitory 301', 'Juan Reyes', 5, 6, 1, 1500),
]
