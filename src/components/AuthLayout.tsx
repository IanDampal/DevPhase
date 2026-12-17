import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import headerImg from '../assets/Header.png'

interface AuthLayoutProps {
  children: ReactNode
  showBack?: boolean
  icon?: ReactNode // round icon that sits half on the picture, half on the card
}

// Shared shell for Login, Signup, Forgot Password, Verify Code and Reset Password.
// The picture has the same height on every page, so the white card starts at the same spot on all of them.
// The card fills the rest of the screen and keeps its content centered.
export default function AuthLayout({ children, showBack = false, icon }: AuthLayoutProps) {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-dvh justify-center bg-[#1d1f6b] md:h-dvh md:overflow-hidden">
      {/* On a computer only this middle column scrolls; the sides stay where they are. */}
      <div className="relative flex min-h-dvh w-full max-w-md flex-col md:h-dvh md:overflow-y-auto">
        {showBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
        )}

        {/* Same height on every page. To lower the white card more, make h-[42dvh] bigger (and max-h / min-h).
            The picture sits at the bottom of this area and is never cropped, so the EDRMO word always shows in full.
            The area has the picture's own background color, so extra space above it blends in. */}
        <div className="relative flex h-[42dvh] max-h-[26rem] min-h-56 shrink-0 items-end justify-center overflow-hidden bg-[#1d1f6b]">
          <img src={headerImg} alt="EDRMO" className="max-h-full max-w-full [clip-path:inset(0_6px_0_6px)]" />
        </div>

        <main className="relative -mt-8 flex flex-1 flex-col justify-center rounded-t-[2.5rem] bg-white px-8 pb-8 pt-8">
          {icon && <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">{icon}</div>}
          <div className={icon ? 'pt-12' : ''}>{children}</div>
        </main>
      </div>
    </div>
  )
}