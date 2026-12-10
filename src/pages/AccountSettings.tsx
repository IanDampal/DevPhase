import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRightIcon } from '@heroicons/react/24/outline'
import { updateProfile } from '../api/Account'
import { useAuth } from '../context/auth'
import { readStoredBoolean, writeStoredBoolean } from '../lib/useStoredBoolean'
import PageHeader from '../components/PageHeader'
import StickyAction from '../components/StickyAction'
import Toggle from '../components/Toggle'

const STOCK_KEY = 'sims-stock-alerts' // same setting as the switch on My Profile
const NEWS_KEY = 'sims-news-offers'

const ROLE_LABEL = { customer: 'Registered Customer', staff: 'Counter Staff', admin: 'EDRMO Administrator' } as const
const MOBILE_PATTERN = /^(09|\+639)\d{9}$/ // Philippine mobile number

const inputClass =
  'mt-1 w-full rounded-xl bg-field px-4 py-3 text-sm font-semibold text-gray-800 placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-brand'

export default function AccountSettings() {
  const { user, updateUser } = useAuth()
  const location = useLocation()
  const passwordMessage = (location.state as { message?: string } | null)?.message

  const [name, setName] = useState(user?.name ?? '')
  const [mobile, setMobile] = useState(user?.mobile ?? '')
  const [stockAlerts, setStockAlerts] = useState(() => readStoredBoolean(STOCK_KEY, true))
  const [newsOffers, setNewsOffers] = useState(() => readStoredBoolean(NEWS_KEY, false))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!user) return null // RequireAuth sends signed-out visitors to the login page

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    if (!name.trim()) return setError('Please enter your full name.')
    if (mobile.trim() && !MOBILE_PATTERN.test(mobile.trim().replace(/\s|-/g, ''))) {
      return setError('Enter a valid mobile number, like 09171234567.')
    }
    setError('')
    setSaving(true)
    try {
      const patch = { name: name.trim(), mobile: mobile.trim().replace(/\s|-/g, '') || undefined }
      await updateProfile(patch, user?.email)
      updateUser(patch)
      writeStoredBoolean(STOCK_KEY, stockAlerts)
      writeStoredBoolean(NEWS_KEY, newsOffers)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="px-4 pb-28 pt-5">
      <PageHeader title="Account Settings" backTo="/profile" />

      {passwordMessage && (
        <p role="status" className="mt-3 text-center text-sm font-semibold text-green-700">
          {passwordMessage}
        </p>
      )}

      <section className="mt-4 rounded-3xl bg-white p-5 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-gold text-base font-extrabold text-navy">
            {initials}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-navy">Personal Details</h2>
            <p className="text-[11px] font-semibold text-gray-500">{ROLE_LABEL[user.role]}</p>
          </div>
        </div>

        <label htmlFor="full-name" className="mt-4 block text-[11px] font-bold text-gray-500">
          Full Name
        </label>
        <input id="full-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />

        <label htmlFor="email" className="mt-3 block text-[11px] font-bold text-gray-500">
          University Email
        </label>
        <input id="email" value={user.email} readOnly aria-readonly="true" className={`${inputClass} cursor-not-allowed opacity-70`} />

        <label htmlFor="mobile" className="mt-3 block text-[11px] font-bold text-gray-500">
          Mobile Number
        </label>
        <input
          id="mobile"
          type="tel"
          inputMode="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Add mobile number"
          autoComplete="tel"
          className={inputClass}
        />
      </section>

      <section className="mt-4 rounded-3xl bg-white p-5 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <h2 className="text-base font-extrabold text-navy">Security &amp; Preferences</h2>
        <ul className="mt-2 divide-y divide-gray-100">
          <li>
            <Link to="/profile/settings/password" className="flex items-center justify-between py-3">
              <span>
                <span className="block text-sm font-extrabold text-navy">Change Password</span>
                <span className="block text-[11px] font-semibold text-gray-500">Keep your account secure</span>
              </span>
              <ChevronRightIcon className="h-4 w-4 text-gray-500" />
            </Link>
          </li>
          <li className="flex items-center justify-between py-3">
            <span>
              <span className="block text-sm font-extrabold text-navy">Stock Alert Notifications</span>
              <span className="block text-[11px] font-semibold text-gray-500">Updates when items are restocked</span>
            </span>
            <Toggle checked={stockAlerts} onChange={setStockAlerts} label="Stock alert notifications" />
          </li>
          <li className="flex items-center justify-between py-3">
            <span>
              <span className="block text-sm font-extrabold text-navy">Share News &amp; Offers</span>
              <span className="block text-[11px] font-semibold text-gray-500">Campus drops and promotions</span>
            </span>
            <Toggle checked={newsOffers} onChange={setNewsOffers} label="Share news and offers" />
          </li>
        </ul>
      </section>

      <StickyAction>
        {error && (
          <p role="alert" className="mb-2 rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-semibold text-red-600 shadow">
            {error}
          </p>
        )}
        {saved && !error && (
          <p role="status" className="mb-2 rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-semibold text-green-700 shadow">
            Changes saved.
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-navy py-4 text-sm font-extrabold text-white shadow-lg transition hover:bg-brand disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </StickyAction>
    </form>
  )
}