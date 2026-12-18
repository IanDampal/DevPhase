import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../../api/auth'
import { useAuth } from '../../context/auth'
import PasswordInput from '../../components/PasswordInput'
import Logo from '../../components/Logo'
import NotFound from '../NotFound'
import headerImg from '../../assets/Header.png'

// Uses the same picture as the customer login (src/assets/Header.png).
// To use a different one, add src/assets/StaffLoginArt.png and it is picked up automatically.
const custom = import.meta.glob('../../assets/StaffLoginArt.png', { eager: true, import: 'default' }) as Record<string, string>
const art = Object.values(custom)[0] ?? headerImg

// The page color above (#1d1f6b) is the background color of Header.png, so the picture blends in.
// The edges of the picture also fade out, so no edge line shows. Remove style={FADE_EDGES} to turn the fade off.
const fade = (dir: string) => `linear-gradient(${dir}, transparent, #000 8%, #000 92%, transparent)`
const FADE_EDGES = {
  maskImage: `${fade('to right')}, ${fade('to bottom')}`,
  maskComposite: 'intersect',
  WebkitMaskImage: `${fade('to right')}, ${fade('to bottom')}`,
  WebkitMaskComposite: 'source-in',
} as const

// Login for staff and admin. Customers use the main login page ("/").
export default function StaffLogin() {
  const navigate = useNavigate()
  const { user: current, signIn } = useAuth()
  const message = (useLocation().state as { message?: string } | null)?.message

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Already logged in: staff go to their home, a logged-in customer just sees "Page not found".
  if (current) return current.role === 'customer' ? <NotFound /> : <Navigate to={current.role === 'admin' ? '/dashboard' : '/staff/dashboard'} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      if (user.role === 'customer') {
        throw new Error('Incorrect email or password.')
      }
      signIn({ name: user.name, email, role: user.role })
      navigate(user.role === 'admin' ? '/dashboard' : '/staff/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#1d1f6b] p-6">
      <div className="flex w-full max-w-5xl items-center justify-center gap-10 lg:gap-16">
        {/* The picture and EDRMO logo only show on wide screens. */}
        <img
          src={art}
          alt="EDRMO"
          className="hidden max-h-[80dvh] w-full max-w-md object-contain lg:block"
          style={FADE_EDGES}
        />

        <main className="w-full max-w-md rounded-3xl bg-white px-8 py-10 shadow-2xl sm:px-12">
          <div className="mb-4 flex justify-center">
            <Logo className="h-16" />
          </div>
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
              className="w-full rounded-xl bg-field px-4 py-4 text-sm font-semibold text-gray-800 outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-brand"
            />

            <div>
              <PasswordInput value={password} onChange={setPassword} />
              <div className="mt-2 text-right">
                <Link to="/forgot-password" className="text-xs font-bold text-gray-500 hover:text-navy">
                  Forgot Password?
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
                className="w-48 rounded-md bg-brand py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-navy disabled:opacity-60"
              >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  )
}