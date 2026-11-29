import type { ReactNode } from 'react'
import bg from '../assets/Background.png'

// The textured background used by every customer page (catalog, search, saved items, profile, settings, notifications).
// On a computer screen it is a phone-width column, centered, with a soft shadow.
export default function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#e4e1d8]">
      <div
        className={`relative min-h-dvh w-full max-w-md bg-[#f4f2ec] bg-cover bg-center bg-no-repeat shadow-2xl ${className}`}
        style={{ backgroundImage: `url(${bg})` }}
      >
        {children}
      </div>
    </div>
  )
}