import { createContext, useContext } from 'react'

export interface GuestPromptValue {
  isGuest: boolean
  // Opens the "Get Restock & Harvest Alerts" pop up.
  openGuestPrompt: () => void
  // Runs the action when the person is logged in; shows the pop up when they are a guest.
  requireAccount: (action: () => void) => void
}

export const GuestPromptContext = createContext<GuestPromptValue | null>(null)

export function useGuestPrompt() {
  const ctx = useContext(GuestPromptContext)
  if (!ctx) throw new Error('useGuestPrompt must be used inside <GuestPromptProvider>')
  return ctx
}