import { NavLink } from 'react-router-dom'
import { useGuestPrompt } from '../context/guestPrompt'
import { HeartIcon, HomeIcon, MagnifyingGlassIcon, UserIcon } from '@heroicons/react/24/outline'

// needsAccount: guests get the sign-up pop up instead of opening the page
const items = [
  { to: '/catalog', label: 'HOME', Icon: HomeIcon, needsAccount: false },
  { to: '/search', label: 'SEARCH', Icon: MagnifyingGlassIcon, needsAccount: false },
  { to: '/favorites', label: 'SAVE', Icon: HeartIcon, needsAccount: true },
  { to: '/profile', label: 'PROFILE', Icon: UserIcon, needsAccount: true },
]

export default function BottomNav() {
  const { isGuest, openGuestPrompt } = useGuestPrompt()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-3 pointer-events-none">
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between rounded-full bg-white/95 p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.2)] backdrop-blur">
        {items.map(({ to, label, Icon, needsAccount }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            onClick={(e) => {
              if (needsAccount && isGuest) {
                e.preventDefault()
                openGuestPrompt()
              }
            }}
            className={({ isActive }) =>
              isActive
                ? 'flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs font-bold text-white'
                : 'flex h-12 flex-1 items-center justify-center text-navy'
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="h-6 w-6" />
                {/* The page name only shows on the page you are on. */}
                {isActive && <span>{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}