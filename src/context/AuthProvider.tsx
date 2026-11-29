import { useState, type ReactNode } from 'react'
import type { SessionUser } from '../types'
import { AuthContext } from './auth'

const KEY = 'sims-user'

function load(): SessionUser | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

function save(user: SessionUser | null) {
  try {
    if (user) localStorage.setItem(KEY, JSON.stringify(user))
    else localStorage.removeItem(KEY)
  } catch {
    /* storage blocked: stay signed in for this tab only */
  }
}

// Mock session kept in the browser. Later: a real login token from your Express API.
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(load)

  function signIn(next: SessionUser) {
    save(next)
    setUser(next)
  }

  function updateUser(patch: Partial<SessionUser>) {
    if (!user) return
    const next = { ...user, ...patch }
    save(next)
    setUser(next)
  }

  function signOut() {
    save(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, signIn, signOut, updateUser }}>{children}</AuthContext.Provider>
}