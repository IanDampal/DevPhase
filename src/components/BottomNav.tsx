import { NavLink } from 'react-router-dom'
import { HeartIcon, HomeIcon, MagnifyingGlassIcon, UserIcon } from '@heroicons/react/24/outline'

const items = [
  { to: '/catalog', label: 'HOME', Icon: HomeIcon },
  { to: '/search', label: 'SEARCH', Icon: MagnifyingGlassIcon },
  { to: '/favorites', label: 'SAVE', Icon: HeartIcon },
  { to: '/profile', label: 'PROFILE', Icon: UserIcon },
]

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-3 pointer-events-none">
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between rounded-full bg-white/95 p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.2)] backdrop-blur">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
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