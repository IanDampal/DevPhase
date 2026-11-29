import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/solid'
import AuthLayout from '../components/AuthLayout'
import { requestPasswordReset } from '../api/auth'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await requestPasswordReset(email)
      // Always go to the code page, even if the email has no account,
      // so the page can't be used to find out who is registered.
      navigate('/verify-code', { state: { email, purpose: 'reset' } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout showBack>
      {/* Envelope + lock icon */}
      <div className="-mt-20 mb-4 flex justify-center">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 shadow-lg">
          <EnvelopeIcon className="h-12 w-12 text-navy" />
          <span className="absolute bottom-5 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-gray-100">
            <LockClosedIcon className="h-4 w-4 text-navy" />
          </span>
        </div>
      </div>

      <h1 className="text-center text-3xl font-extrabold tracking-tight text-navy">
        FORGOT PASSWORD?
      </h1>
      <p className="mt-2 text-center text-sm font-bold text-gold">
        Enter your email to verify your account
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          autoComplete="email"
          className="w-full rounded-xl bg-field px-4 py-4 text-sm font-semibold text-gray-800 shadow-md placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-brand disabled:opacity-60"
        />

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
          {loading ? 'SENDING...' : 'SEND CODE'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs font-bold text-gray-500">
        Remember your password?{' '}
        <Link to="/" className="text-navy hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  )
}