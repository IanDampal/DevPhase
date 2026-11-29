import type { SessionUser } from '../types'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

// MOCK. Later: PATCH /api/me with the changed fields.
export async function updateProfile(patch: Partial<Pick<SessionUser, 'name' | 'mobile'>>): Promise<void> {
  await delay()
  void patch
}

// MOCK. Later: POST /api/me/password. The server checks the current password and stores the new one hashed.
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await delay()
  if (!currentPassword) throw new Error('Please enter your current password.')
  if (currentPassword === newPassword) throw new Error('Your new password must be different from the current one.')
}