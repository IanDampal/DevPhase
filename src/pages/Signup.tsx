import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerAccount } from '../api/auth'
import AuthLayout from '../components/AuthLayout'
import GoogleButton from '../components/GoogleButton'
import PasswordInput from '../components/PasswordInput'

const inputClass =
  'w-full rounded-xl bg-field px-4 py-4 text-sm font-semibold text-gray-800 placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-brand'

export default function Signup() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return setError('Please fill in all fields.')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setError('')
    setLoading(true)
    try {
      await registerAccount({ firstName, lastName, email, password })
      // Verify the email with a 6-digit code before the account is ready.
      navigate('/verify-code', { state: { email, purpose: 'signup', name: `${firstName.trim()} ${lastName.trim()}` } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout showBack compact>
      <h1 className="text-center text-3xl font-extrabold tracking-tight text-navy">Create an Account</h1>
      <p className="mt-1 text-center text-sm font-bold text-gold">Please enter your details!</p>

      <div className="mt-5">
        <GoogleButton label="Sign in with Google" className="w-full" />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" autoComplete="given-name" className={inputClass} />
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" autoComplete="family-name" className={inputClass} />
        </div>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" autoComplete="email" className={inputClass} />
        <PasswordInput value={password} onChange={setPassword} placeholder="Password" autoComplete="new-password" />
        <PasswordInput value={confirm} onChange={setConfirm} placeholder="Confirm Password" autoComplete="new-password" />

        {error && (
          <p role="alert" className="text-center text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="flex justify-center pt-1">
          <button
            type="submit"
            disabled={loading}
            className="w-44 rounded-md bg-brand py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-navy disabled:opacity-60"
          >
            {loading ? 'CREATING...' : 'Create Account'}
          </button>
        </div>

        <p className="text-center text-[11px] font-semibold leading-snug text-gray-500">
          By Signing up for EDRMO account means you agree to the Privacy Policy and Terms of Service
        </p>
      </form>

      <p className="mt-4 text-center text-xs font-bold text-gray-500">
        Already have an Account?{' '}
        <Link to="/" className="text-navy hover:underline">
          Login here
        </Link>
      </p>
    </AuthLayout>
  )
}