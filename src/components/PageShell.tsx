import type { ReactNode } from 'react'
import bg from '../assets/Background.png'

// The textured background used by every customer page (catalog, search, saved items, profile, settings, notifications).
// On a computer screen it is a phone-width column, centered, with a soft shadow.
//
// The picture is pinned to the screen (position: fixed), so it stays the same size and in the same place
// when the page gets longer or shorter (for example when switching between Panika, Hatchery and Hostel)
// and when you scroll. Only the content moves on top of it.
export default function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#e4e1d8] md:h-dvh md:overflow-hidden">
      {/* On a computer only this middle column scrolls; the sides stay where they are. */}
      <div className={`relative min-h-dvh w-full max-w-md bg-[#f4f2ec] shadow-2xl md:h-dvh md:overflow-y-auto ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-md -translate-x-1/2 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${bg})` }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  )
}