import { NavLink, useLocation } from 'react-router-dom'
import {
  ChartBarIcon,
  ClockIcon,
  Squares2X2Icon,
  UserGroupIcon,
  ArrowsRightLeftIcon,
  RectangleGroupIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../context/auth'

// 'also' = other pages that belong to this menu item (the menu item stays highlighted on them)
const items: { to: string; label: string; Icon: typeof ClockIcon; also?: string }[] = [
  { to: '/staff/dashboard', label: 'Dashboard', Icon: RectangleGroupIcon, also: '/staff/forecast' },
  { to: '/staff/transaction', label: 'Transaction', Icon: ArrowsRightLeftIcon },
  { to: '/staff/inventory', label: 'Inventory', Icon: Squares2X2Icon },
  { to: '/staff/history', label: 'History', Icon: ClockIcon },
  { to: '/staff/customer', label: 'Customer', Icon: UserGroupIcon },
  { to: '/staff/reports', label: 'Reports', Icon: ChartBarIcon },
]

// Left menu of the staff pages. Below the "lg" screen size it shrinks to icons only.
export default function StaffSidebar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const initials = (user?.name ?? 'S')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-16 flex-col bg-navy py-5 text-white lg:w-44">
      <div className="flex items-center justify-center gap-2 px-3 lg:justify-start lg:px-5">
        {/* small logo mark */}
        <span className="flex h-8 items-end gap-0.5" aria-hidden="true">
          <span className="h-3 w-1.5 rounded-sm bg-gold" />
          <span className="h-5 w-1.5 rounded-sm bg-gold" />
          <span className="h-7 w-1.5 rounded-sm bg-gold" />
        </span>
        <span className="hidden text-sm font-extrabold leading-tight lg:block">
          EDRMO
          <br />
          <span className="font-bold text-white/80">| SIMS</span>
        </span>
      </div>

      <nav className="mt-8 flex flex-col gap-1.5 px-2.5 lg:px-3">
        {items.map(({ to, label, Icon, also }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              `flex items-center justify-center gap-3 rounded-full py-2.5 text-xs font-bold transition lg:justify-start lg:px-4 ${
                isActive || (also && pathname.startsWith(also)) ? 'bg-white text-navy' : 'text-white/90 hover:bg-white/10'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-2 lg:px-3">
        <NavLink
          to="/staff/account"
          aria-label="Account and profile settings"
          className={({ isActive }) => `flex items-center justify-center gap-2.5 rounded-full p-1.5 transition lg:justify-start ${isActive ? 'bg-white text-navy' : 'hover:bg-white/10'}`}
        >
          {({ isActive }) => (
            <>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${isActive ? 'bg-[#eef0fa] text-navy' : 'bg-white text-navy'}`}>{initials}</span>
              <span className="hidden min-w-0 text-xs leading-tight lg:block">
                <span className="block truncate font-bold">{user?.name}</span>
                <span className={`block text-[10px] font-medium ${isActive ? 'text-gray-500' : 'text-white/70'}`}>EDRMO {user?.role === 'admin' ? 'Admin' : 'Staff'}</span>
              </span>
            </>
          )}
        </NavLink>
      </div>
    </aside>
  )
}