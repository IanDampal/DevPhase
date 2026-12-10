import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import { changePassword, updateProfile } from '../../api/Account'
import { getLoginActivity, resetDemoData } from '../../api/staffAccount'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { useAuth } from '../../context/auth'
import { formatDMY } from '../../lib/staffFormat'
import { stampTime } from '../../lib/historyFormat'
import type { LoginActivity } from '../../types'

const ROLE_LABEL = { customer: 'Registered Customer', staff: 'EDRMO Counter Staff', admin: 'EDRMO Administrator' } as const
const MOBILE_PATTERN = /^(09|\+639)\d{9}$/ // Philippine mobile number
const inputClass = 'h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand read-only:text-gray-600'

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[10px] font-extrabold text-gray-800">
        {label}
      </label>
      <div className="mt-1">{children}</div>
    </div>
  )
}

type Mode = 'view' | 'edit' | 'password'

export default function Account() {
  const { user, updateUser } = useAuth()
  const [mode, setMode] = useState<Mode>('view')
  const [name, setName] = useState(user?.name ?? '')
  const [mobile, setMobile] = useState(user?.mobile ?? '')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [logins, setLogins] = useState<LoginActivity[]>([])
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    let cancelled = false
    getLoginActivity().then((l) => !cancelled && setLogins(l))
    return () => {
      cancelled = true
    }
  }, [])

  if (!user) return null

  const editable = mode !== 'view'
  const initials = (user.name || 'S')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

  function start(m: Mode) {
    setName(user?.name ?? '')
    setMobile(user?.mobile ?? '')
    setCurrent('')
    setNext('')
    setConfirm('')
    setError('')
    setNotice('')
    setMode(m)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please enter your full name.')
    const cleanMobile = mobile.replace(/\s|-/g, '')
    if (cleanMobile && !MOBILE_PATTERN.test(cleanMobile)) return setError('Enter a valid mobile number, like 09171234567.')
    const changingPassword = mode === 'password' && (current || next || confirm)
    if (mode === 'password' && !changingPassword) return setError('Fill in the password fields, or press Cancel.')
    if (changingPassword) {
      if (!current) return setError('Please enter your current password.')
      if (next.length < 8) return setError('Your new password must be at least 8 characters.')
      if (next !== confirm) return setError('The new passwords do not match.')
    }
    setSaving(true)
    try {
      const patch = { name: name.trim(), mobile: cleanMobile || undefined }
      await updateProfile(patch, user?.email)
      if (changingPassword) await changePassword(current, next)
      updateUser(patch)
      setNotice(changingPassword ? 'Your changes and new password were saved.' : 'Your changes were saved.')
      setMode('view')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">Account &amp; Profile Settings</h1>
        <p className="text-[11px] font-medium text-gray-500">Manage your personal information and keep your account secure.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Profile summary">
          <div className="flex flex-col items-center text-center">
            <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eef0fa] text-xl font-extrabold text-navy">
              {initials}
            </div>
            <p className="mt-3 text-lg font-extrabold text-gray-900">{user.name}</p>
            <span className="mt-1 rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700">{ROLE_LABEL[user.role]}</span>
            <p className="mt-2 break-all text-[10px] font-semibold text-gray-500">{user.email}</p>
            <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Account active
            </p>
          </div>
          <div className="mt-4 border-t border-gray-100 pt-3">
            <h2 className="text-sm font-extrabold text-gray-900">Recent login activity</h2>
            <p className="text-[10px] font-medium text-gray-400">Your latest account sign-ins</p>
            <ul className="mt-2 divide-y divide-gray-100">
              {logins.map((l) => (
                <li key={l.at} className="flex items-start justify-between gap-2 py-2">
                  <div className="flex items-start gap-2">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${l.current ? 'bg-emerald-600' : 'bg-gray-400'}`} />
                    <div>
                      <p className="text-[11px] font-extrabold text-gray-900">
                        {l.current ? 'Today, ' : ''}
                        {formatDMY(l.at.slice(0, 10))}
                      </p>
                      <p className={`text-[9px] font-semibold ${l.current ? 'text-emerald-700' : 'text-gray-400'}`}>{l.current ? 'Current session' : 'Successful sign-in'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-gray-500">{stampTime(l.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <form onSubmit={handleSave} className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Personal details">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">Personal details</h2>
              <p className="text-[10px] font-medium text-gray-400">Update the information associated with your account.</p>
            </div>
            {mode !== 'password' && (
              <button type="button" onClick={() => start('password')} className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[10px] font-bold text-gray-800 ring-1 ring-gray-300 transition hover:bg-gray-100">
                <LockClosedIcon className="h-3.5 w-3.5" />
                Change Password
              </button>
            )}
          </div>

          {notice && (
            <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
              {notice}
            </p>
          )}

          <div className={`mt-4 grid gap-3 ${mode === 'password' ? 'sm:grid-cols-2' : ''}`}>
            <div className={mode === 'password' ? 'sm:col-span-2' : ''}>
              <Field id="acc-name" label="Full Name">
                <input id="acc-name" value={editable ? name : user.name} readOnly={!editable} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
              </Field>
            </div>
            <Field id="acc-email" label="Email Address">
              <input id="acc-email" value={user.email} readOnly aria-readonly="true" className={`${inputClass} cursor-not-allowed`} />
            </Field>
            <Field id="acc-mobile" label="Contact Number">
              <input id="acc-mobile" value={editable ? mobile : (user.mobile ?? '')} readOnly={!editable} onChange={(e) => setMobile(e.target.value)} placeholder="0917 123 4567" autoComplete="tel" className={inputClass} />
            </Field>
          </div>
          {editable && <p className="mt-2 text-[9px] font-medium text-gray-400">Your email is your sign-in, so it can only be changed by an administrator.</p>}

          {mode === 'password' && (
            <div className="mt-5 border-t border-gray-100 pt-4">
              <h3 className="text-base font-extrabold text-gray-900">Change Password</h3>
              <p className="text-[10px] font-medium text-gray-400">Choose a strong password to protect your account.</p>
              <div className="mt-3 space-y-3">
                <Field id="acc-current" label="Current Password">
                  <input id="acc-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" placeholder="Enter current password" className={inputClass} />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field id="acc-new" label="New Password">
                    <input id="acc-new" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" placeholder="Enter new password" className={inputClass} />
                  </Field>
                  <Field id="acc-confirm" label="Confirm Password">
                    <input id="acc-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Confirm new password" className={inputClass} />
                  </Field>
                </div>
                <p className="text-[9px] font-medium text-gray-400">Use at least 8 characters.</p>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            {editable && (
              <button type="button" onClick={() => start('view')} className="rounded-full bg-gray-100 px-5 py-2.5 text-[11px] font-bold text-gray-700 hover:bg-gray-200">
                Cancel
              </button>
            )}
            {editable ? (
              <button key="save" type="submit" disabled={saving} className="rounded-full bg-navy px-6 py-2.5 text-[11px] font-bold text-white transition hover:bg-brand disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            ) : (
              <button key="edit" type="button" onClick={() => start('edit')} className="rounded-full bg-navy px-6 py-2.5 text-[11px] font-bold text-white transition hover:bg-brand">
                Edit Changes
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 text-[10px] font-semibold text-gray-500">
        <span>Demo data (sales, stock and customers) is saved in this browser.</span>
        {confirmReset ? (
          <>
            <button
              type="button"
              onClick={() => resetDemoData().then(() => window.location.reload())}
              className="rounded-full bg-red-600 px-3 py-1 font-bold text-white hover:bg-red-700"
            >
              Yes, reset everything
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="font-bold text-gray-600 hover:text-gray-900">
              Cancel
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="font-bold text-brand underline hover:text-navy">
            Reset demo data
          </button>
        )}

      </div>
    </div>
  )
}