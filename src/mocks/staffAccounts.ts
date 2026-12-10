import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { StaffAccount, StaffAccountRole } from '../types'

// [name, role, assigned area, inactive?]
const PEOPLE: [string, StaffAccountRole, string, boolean?][] = [
  ['Maria Santos', 'Director', 'Admin Office'],
  ['Juan Dela Cruz', 'Unit Manager', 'Panika-Hub'],
  ['Angela Reyes', 'Unit Manager', 'Hatchery'],
  ['Carlo Mendoza', 'Unit Manager', 'Hostel'],
  ['Ramon Villanueva', 'Unit Manager', 'Dormitory'],
  ['Patricia Gomez', 'Unit Manager', 'Venues'],
  ['Isabel Garcia', 'Staff', 'Admin Office'],
  ['Rafael Torres', 'Staff', 'Staff House'],
  ['Sofia Ramos', 'Staff', 'Vendors', true],
  ['Miguel Flores', 'Staff', 'Panika-Hub'],
  ['Ana Cruz', 'Staff', 'Panika-Hub'],
  ['Leo Ramos', 'Staff', 'Hatchery'],
  ['Mia Lopez', 'Staff', 'Hostel'],
  ['Diego Castillo', 'Staff', 'Hatchery'],
  ['Bianca Navarro', 'Staff', 'Dormitory'],
  ['Paolo Aquino', 'Staff', 'Venues'],
  ['Clara Bautista', 'Staff', 'Panika-Hub'],
  ['Enzo Fernandez', 'Staff', 'Hostel'],
  ['Liza Pascual', 'Staff', 'Vendors'],
  ['Noel Santiago', 'Staff', 'Staff House'],
  ['Grace Domingo', 'Staff', 'Hatchery'],
  ['Victor Ramirez', 'Staff', 'Dormitory', true],
  ['Hannah Cortez', 'Staff', 'Venues'],
  ['Jerome Soriano', 'Staff', 'Panika-Hub'],
]

export const emailFor = (name: string) => `${name.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.')}@msunaawan.edu.ph`.replace('.dela.', '.dela')

// Sample accounts. Last sign-in times are placed relative to today so they always look recent.
export function mockStaffAccounts(): StaffAccount[] {
  const today = toISO(new Date())
  return PEOPLE.map(([name, role, area, inactive], i) => {
    const hh = 7 + ((i * 5) % 10)
    const mm = (i * 17) % 60
    const daysAgo = inactive ? 45 + i : i % 6
    return {
      id: i + 1,
      name,
      email: emailFor(name),
      role,
      area,
      status: inactive ? 'Inactive' : 'Active',
      lastLogin: `${addDays(today, -daysAgo)}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
    }
  })
}
