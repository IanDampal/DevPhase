import type { StaffAccountRole } from '../types'

export const ROLES: StaffAccountRole[] = ['Director', 'Unit Manager', 'Staff']
export const AREAS = ['Admin Office', 'Panika-Hub', 'Hatchery', 'Hostel', 'Dormitory', 'Staff House', 'Vendors', 'Venues']

export const ROLE_PILL: Record<StaffAccountRole, string> = {
  Director: 'bg-emerald-100 text-emerald-700',
  'Unit Manager': 'bg-sky-100 text-sky-700',
  Staff: 'bg-gray-100 text-gray-700',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// "2026-11-18T09:42" -> { date: "18 Nov 2026", time: "09:42 AM" }. Empty when the person never signed in.
export function loginParts(at: string) {
  if (!at) return null
  const h = Number(at.slice(11, 13))
  return {
    date: `${Number(at.slice(8, 10))} ${MONTHS[Number(at.slice(5, 7)) - 1]} ${at.slice(0, 4)}`,
    time: `${String(h % 12 || 12).padStart(2, '0')}:${at.slice(14, 16)} ${h < 12 ? 'AM' : 'PM'}`,
  }
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
