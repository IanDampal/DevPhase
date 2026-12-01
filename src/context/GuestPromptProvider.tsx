import { useState, type ReactNode } from 'react'
import GuestAlertModal from '../components/GuestAlertModal'
import { useAuth } from './auth'
import { GuestPromptContext } from './guestPrompt'

export default function GuestPromptProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const isGuest = !user

  return (
    <GuestPromptContext.Provider
      value={{
        isGuest,
        openGuestPrompt: () => setOpen(true),
        requireAccount: (action) => (isGuest ? setOpen(true) : action()),
      }}
    >
      {children}
      {open && isGuest && <GuestAlertModal onClose={() => setOpen(false)} />}
    </GuestPromptContext.Provider>
  )
}