import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { KeyIcon } from '@heroicons/react/24/outline'
import AuthLayout from '../components/AuthLayout'
import PasswordInput from '../components/PasswordInput'
import { resetPassword } from '../api/auth'

export default function ResetPassword() {
  const navigate = useNavigate()
  const state = useLocation().state as { email: string; code: string } | null

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Must come through the code page first.
  if (!state) return <Navigate to="/forgot-password" replace />
  const { email, code } = state

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setError('')
    setLoading(true)
    try {
      await resetPassword(email, code, password)
      navigate('/', { state: { message: 'Password updated. Please log in.' }, replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout showBack>
      <div className="-mt-20 mb-4 flex justify-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 shadow-lg">
          <KeyIcon className="h-12 w-12 text-navy" />
        </div>
      </div>

      <h1 className="text-center text-3xl font-extrabold tracking-tight text-navy">NEW PASSWORD</h1>
      <p className="mt-2 text-center text-sm font-bold text-gold">Choose a new password for your account</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <PasswordInput value={password} onChange={setPassword} placeholder="New Password" autoComplete="new-password" />
        <PasswordInput value={confirm} onChange={setConfirm} placeholder="Confirm New Password" autoComplete="new-password" />
        <p className="text-[11px] font-semibold text-gray-500">Use at least 8 characters.</p>

        {error && (
          <p role="alert" className="text-center text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-navy py-3.5 text-xs font-bold tracking-wide text-white shadow-lg transition hover:bg-brand disabled:opacity-60"
        >
          {loading ? 'SAVING...' : 'RESET PASSWORD'}
        </button>
      </form>
    </AuthLayout>
  )
}