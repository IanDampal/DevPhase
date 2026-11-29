import type { ReactNode } from 'react'

// A full-width button pinned to the bottom of the screen (Save Changes, Update Password).
export default function StickyAction({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-4 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md">{children}</div>
    </div>
  )
}