import type { ComponentType, ReactNode, SVGProps } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BellIcon, ChevronRightIcon, DocumentTextIcon, UserIcon } from '@heroicons/react/24/outline'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../context/auth'
import { useStoredBoolean } from '../lib/useStoredBoolean'

const ROLE_LABEL = { customer: 'Registered Customer', staff: 'Counter Staff', admin: 'EDRMO Administrator' } as const

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')
}

interface RowProps {
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  title: string
  subtitle: string
  right: ReactNode
}

function RowContent({ Icon, title, subtitle, right }: RowProps) {
  return (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-field/70 text-navy">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-sm font-extrabold text-navy">{title}</span>
        <span className="block text-[11px] font-semibold text-gray-500">{subtitle}</span>
      </span>
      {right}
    </>
  )
}

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [stockAlerts, setStockAlerts] = useStoredBoolean('sims-stock-alerts', true)

  if (!user) return null // RequireAuth sends signed-out visitors to the login page

  function handleLogOut() {
    signOut()
    navigate('/', { replace: true })
  }

  const chevron = <ChevronRightIcon className="h-4 w-4 text-gray-500" />

  return (
    <div className="px-4 pt-5">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy">My Profile</h1>
        <NotificationBell />
      </header>

      <section className="mt-5 flex flex-col items-center rounded-3xl bg-white px-4 py-6 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-xl font-extrabold text-navy">
          {initials(user.name)}
        </div>
        <h2 className="mt-3 text-xl font-extrabold text-navy">{user.name}</h2>
        <p className="text-xs font-semibold text-gray-500">{user.email}</p>
        <span className="mt-2 rounded-full bg-field px-3 py-1 text-[11px] font-bold text-navy">{ROLE_LABEL[user.role]}</span>
      </section>

      <ul className="mt-4 divide-y divide-gray-100 rounded-3xl bg-white shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <li>
          <Link to="/profile/purchases" className="flex items-center gap-3 px-4 py-4">
            <RowContent Icon={DocumentTextIcon} title="Purchase History" subtitle="View past counter receipts" right={chevron} />
          </Link>
        </li>
        <li className="flex items-center gap-3 px-4 py-4">
          <RowContent
            Icon={BellIcon}
            title="Stock Alert Notifications"
            subtitle="Updates when items are restocked"
            right={
              <button
                role="switch"
                aria-checked={stockAlerts}
                aria-label="Stock alert notifications"
                onClick={() => setStockAlerts(!stockAlerts)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition ${stockAlerts ? 'bg-navy' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${stockAlerts ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            }
          />
        </li>
        <li>
          <Link to="/profile/settings" className="flex items-center gap-3 px-4 py-4">
            <RowContent Icon={UserIcon} title="Account Settings" subtitle="Personal details and security" right={chevron} />
          </Link>
        </li>
      </ul>

      <button
        onClick={handleLogOut}
        className="mt-5 w-full rounded-full border-2 border-navy bg-white/70 py-3 text-sm font-extrabold text-navy hover:bg-white"
      >
        Log Out
      </button>

      <footer className="mt-5 text-center">
        <p className="text-[11px] font-extrabold text-navy">EDRMO-SIMS</p>
        <p className="text-[11px] font-semibold text-gray-500">Your campus. Your identity.</p>
      </footer>
    </div>
  )
}