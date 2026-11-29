import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import headerImg from '../assets/Header.png'

interface AuthLayoutProps {
  children: ReactNode
  showBack?: boolean
  compact?: boolean // shorter top image, for long forms
}

// Shared shell for Login, Forgot Password, Signup: navy top image + white rounded card.
export default function AuthLayout({ children, showBack = false, compact = false }: AuthLayoutProps) {
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-navy flex justify-center">
      <div className="relative flex min-h-dvh w-full max-w-md flex-col">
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

        {/* The picture takes whatever space is left; the white card below is only as tall as its content. */}
        <div className={`relative flex-1 overflow-hidden ${compact ? 'min-h-36' : 'min-h-52'}`}>
          <img src={headerImg} alt="EDRMO" className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>

        <main className="relative -mt-8 rounded-t-[2.5rem] bg-white px-8 pb-8 pt-8">{children}</main>
      </div>
    </div>
  )
}