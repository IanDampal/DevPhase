import type { AuditRole, StaffAccount } from '../types'

// "Maria Santos" -> "m.santos"
export function usernameOf(name: string) {
  const parts = name
    .toLowerCase()
    .replace(/[^a-z ]/g, '')
    .split(' ')
    .filter(Boolean)
  if (parts.length < 2) return parts[0] ?? 'user'
  return `${parts[0][0]}.${parts[parts.length - 1]}`
}

// Who is behind an action: the role comes from their staff account, or "Admin" for the system administrator.
export function identify(name: string, accounts: StaffAccount[]): { username: string; role: AuditRole } {
  if (name === 'EDRMO Administrator') return { username: 'admin', role: 'Admin' }
  const acc = accounts.find((a) => a.name === name)
  const role: AuditRole = acc ? (acc.role === 'Unit Manager' ? 'Manager' : acc.role) : 'Staff'
  return { username: usernameOf(name), role }
}

export const AUDIT_ACTIONS = ['Created', 'Updated', 'Deleted', 'Exported', 'Signed in'] as const
export const AUDIT_ROLES: AuditRole[] = ['Admin', 'Director', 'Manager', 'Staff']

export const ACTION_PILL: Record<(typeof AUDIT_ACTIONS)[number], string> = {
  Created: 'bg-emerald-100 text-emerald-700',
  Updated: 'bg-sky-100 text-sky-700',
  Deleted: 'bg-red-100 text-red-700',
  Exported: 'bg-violet-100 text-violet-700',
  'Signed in': 'bg-orange-100 text-orange-700',
}

export const ROLE_PILL: Record<AuditRole, string> = {
  Admin: 'bg-sky-100 text-sky-700',
  Director: 'bg-blue-100 text-blue-700',
  Manager: 'bg-indigo-100 text-indigo-700',
  Staff: 'bg-gray-100 text-gray-700',
}
