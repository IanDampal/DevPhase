import { NavLink } from 'react-router-dom'
import {
  ArrowTrendingUpIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  IdentificationIcon,
  PresentationChartLineIcon,
  RectangleGroupIcon,
  Squares2X2Icon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../context/auth'

const items: { to: string; label: string; Icon: typeof ChartBarIcon }[] = [
  { to: '/dashboard', label: 'Dashboard', Icon: RectangleGroupIcon },
  { to: '/analytics', label: 'Analytics', Icon: PresentationChartLineIcon },
  { to: '/inventory', label: 'Inventory', Icon: Squares2X2Icon },
  { to: '/forecast', label: 'Forecast', Icon: ArrowTrendingUpIcon },
  { to: '/staff-accounts', label: 'Staff Accounts', Icon: IdentificationIcon },
  { to: '/reports', label: 'Reports', Icon: ChartBarIcon },
  { to: '/audit-logs', label: 'Audit Logs', Icon: ClipboardDocumentListIcon },
  { to: '/customers', label: 'Customer', Icon: UserGroupIcon },
]

// Left menu of the admin pages. Below the "lg" screen size it shrinks to icons only.
export default function AdminSidebar() {
  const { user } = useAuth()
  const initials = (user?.name ?? 'A')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-16 flex-col bg-navy py-5 text-white lg:w-44">
      <div className="flex items-center justify-center gap-2 px-3 lg:justify-start lg:px-5">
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

      <nav className="mt-8 flex flex-col gap-1.5 overflow-y-auto px-2.5 lg:px-3" aria-label="Admin menu">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) => `flex items-center justify-center gap-3 rounded-full py-2.5 text-xs font-bold transition lg:justify-start lg:px-4 ${isActive ? 'bg-white text-navy' : 'text-white/90 hover:bg-white/10'}`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-2 lg:px-3">
        <div className="flex items-center justify-center gap-2.5 rounded-full p-1.5 lg:justify-start">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-navy">{initials}</span>
          <span className="hidden min-w-0 text-xs leading-tight lg:block">
            <span className="block truncate font-bold">{user?.name}</span>
            <span className="block text-[10px] font-medium text-white/70">EDRMO Director</span>
          </span>
        </div>
      </div>
    </aside>
  )
}