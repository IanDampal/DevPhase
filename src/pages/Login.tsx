import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../context/auth'
import AuthLayout from '../components/AuthLayout'
import PasswordInput from '../components/PasswordInput'

export default function Login() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  // e.g. "Password updated. Please log in." sent from the Reset Password page
  const message = (useLocation().state as { message?: string } | null)?.message

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      if (user.role !== 'customer') {
        throw new Error('Incorrect email or password.')
      }
      signIn({ name: user.name, email, role: user.role, mobile: user.mobile })
      navigate('/catalog')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-center text-3xl font-extrabold tracking-tight text-navy">WELCOME BACK!</h1>
      <p className="mt-2 text-center text-sm font-bold text-gold">Please login to your account</p>

      {message && (
        <p role="status" className="mt-4 text-center text-sm font-semibold text-green-700">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          autoComplete="email"
          className="w-full rounded-xl bg-field px-4 py-4 text-sm font-semibold text-gray-800 placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-brand"
        />

        <div>
          <PasswordInput value={password} onChange={setPassword} />
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-xs font-bold text-gray-500 hover:text-navy">
              Forgot Password
            </Link>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-center text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="flex justify-center pt-1">
          <button
            type="submit"
            disabled={loading}
            className="w-40 rounded-md bg-brand py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-navy disabled:opacity-60"
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </div>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs font-bold text-gray-500">
        <span className="h-px flex-1 bg-gray-700" />
        Or
        <span className="h-px flex-1 bg-gray-700" />
      </div>

      {/* Guests can browse the catalog, hatchery and hostel without an account */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => navigate('/catalog')}
          className="w-52 rounded-md bg-gold py-2.5 text-xs font-extrabold tracking-wide text-navy transition hover:brightness-95"
        >
          CONTINUE AS GUEST
        </button>
      </div>

      <p className="mt-6 text-center text-xs font-bold text-gray-500">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="text-navy hover:underline">
          Signup
        </Link>
      </p>
    </AuthLayout>
  )
}