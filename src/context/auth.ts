import { createContext, useContext } from 'react'
import type { SessionUser } from '../types'

export interface AuthValue {
  user: SessionUser | null
  signIn: (user: SessionUser) => void
  signOut: () => void
  updateUser: (patch: Partial<SessionUser>) => void
}

export const AuthContext = createContext<AuthValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}