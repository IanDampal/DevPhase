import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckIcon, LockClosedIcon } from '@heroicons/react/24/solid'
import { changePassword } from '../api/Account'
import { meetsAllRules, PASSWORD_RULES } from '../lib/password'
import PageHeader from '../components/PageHeader'
import PasswordInput from '../components/PasswordInput'
import StickyAction from '../components/StickyAction'

const labelClass = 'block text-[11px] font-bold text-gray-500'

export default function ChangePassword() {
  const navigate = useNavigate()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!current) return setError('Please enter your current password.')
    if (!meetsAllRules(next)) return setError('Your new password does not meet all the requirements below.')
    if (next !== confirm) return setError('The new passwords do not match.')
    setError('')
    setSaving(true)
    try {
      await changePassword(current, next)
      navigate('/profile/settings', { state: { message: 'Password updated.' }, replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-4 pb-28 pt-5">
      <PageHeader title="Change Password" backTo="/profile/settings" />

      <section className="mt-4 rounded-3xl bg-white p-5 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-field text-navy">
            <LockClosedIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-navy">Choose a new password</h2>
          <p className="text-[11px] font-semibold text-gray-500">Keep your university storefront account secure</p>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="current-password" className={labelClass}>Current Password</label>
            <div className="mt-1">
              <PasswordInput id="current-password" value={current} onChange={setCurrent} placeholder="Enter your current password" autoComplete="current-password" />
            </div>
          </div>
          <div>
            <label htmlFor="new-password" className={labelClass}>New Password</label>
            <div className="mt-1">
              <PasswordInput id="new-password" value={next} onChange={setNext} placeholder="Enter new password" autoComplete="new-password" />
            </div>
          </div>
          <div>
            <label htmlFor="confirm-password" className={labelClass}>Confirm New Password</label>
            <div className="mt-1">
              <PasswordInput id="confirm-password" value={confirm} onChange={setConfirm} placeholder="Re-enter new password" autoComplete="new-password" />
            </div>
          </div>
        </div>

        <p className="mt-4 text-[11px] font-extrabold text-navy">Your new password must include:</p>
        <ul className="mt-2 space-y-1.5">
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(next)
            return (
              <li key={rule.id} className={`flex items-center gap-2 text-[11px] font-semibold ${ok ? 'text-green-700' : 'text-gray-500'}`}>
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${ok ? 'border-green-600 bg-green-600 text-white' : 'border-gray-400'}`}
                >
                  {ok && <CheckIcon className="h-2.5 w-2.5" />}
                </span>
                {rule.label}
                <span className="sr-only">{ok ? ' (done)' : ' (not yet)'}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <StickyAction>
        {error && (
          <p role="alert" className="mb-2 rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-semibold text-red-600 shadow">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-navy py-4 text-sm font-extrabold text-white shadow-lg transition hover:bg-brand disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </StickyAction>
    </form>
  )
}