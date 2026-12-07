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
    <div className="flex min-h-dvh justify-center bg-navy md:h-dvh md:overflow-hidden">
      {/* On a computer only this middle column scrolls; the sides stay where they are. */}
      <div className="relative flex min-h-dvh w-full max-w-md flex-col shadow-2xl md:h-dvh md:overflow-y-auto">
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

        {/* Same height on every page. To change it, edit h-[34dvh] (34% of the screen height) and its min/max. */}
        <div className="relative h-[34dvh] max-h-80 min-h-44 shrink-0 overflow-hidden">
          <img src={headerImg} alt="EDRMO" className="absolute inset-0 h-full w-full object-cover object-center" />
        </div>

        <main className="relative -mt-8 flex flex-1 flex-col justify-center rounded-t-[2.5rem] bg-white px-8 pb-8 pt-8">
          {icon && <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">{icon}</div>}
          <div className={icon ? 'pt-12' : ''}>{children}</div>
        </main>
      </div>
    </div>
  )
}