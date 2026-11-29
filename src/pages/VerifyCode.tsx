import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ShieldCheckIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/auth'
import AuthLayout from '../components/AuthLayout'
import OtpInput from '../components/OtpInput'
import { resendCode, verifyCode, type CodePurpose } from '../api/auth'

const CODE_LENGTH = 6
const RESEND_SECONDS = 45

// Same screen, different wording depending on why the code was sent.
const TEXT: Record<CodePurpose, { title: string; button: string; note: string }> = {
  reset: {
    title: 'ENTER RESET CODE',
    button: 'VERIFY',
    note: "Next, you'll choose a new password",
  },
  signup: {
    title: 'VERIFY YOUR EMAIL',
    button: 'VERIFY & CONTINUE',
    note: 'Your account will be ready once verified',
  },
}

interface LocationState {
  email: string
  purpose: CodePurpose
  name?: string // signup only
}

export default function VerifyCode() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const state = useLocation().state as LocationState | null

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [secondsLeft])

  // Opened directly without starting from Login / Signup / Forgot Password.
  if (!state) return <Navigate to="/" replace />
  const { email, purpose, name } = state
  const text = TEXT[purpose]

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault()
    if (code.length < CODE_LENGTH) {
      setError('Please enter the 6-digit code.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await verifyCode(email, code, purpose)
      if (purpose === 'reset') {
        navigate('/reset-password', { state: { email, code }, replace: true })
      } else {
        signIn({ name: name || email, email, role: 'customer' }) // signup: account verified
        navigate('/catalog', { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.')
      setCode('')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (secondsLeft > 0) return
    await resendCode(email, purpose)
    setCode('')
    setError('')
    setSecondsLeft(RESEND_SECONDS)
  }

  const mm = Math.floor(secondsLeft / 60)
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <AuthLayout showBack>
      <div className="-mt-20 mb-4 flex justify-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 shadow-lg">
          <ShieldCheckIcon className="h-12 w-12 text-navy" />
        </div>
      </div>

      <h1 className="text-center text-3xl font-extrabold tracking-tight text-navy">{text.title}</h1>
      <p className="mt-2 text-center text-sm font-bold text-gold">We sent a 6-digit code to your email</p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} disabled={loading} />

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
          {loading ? 'VERIFYING...' : text.button}
        </button>
        <p className="text-center text-[11px] font-semibold text-gray-500">{text.note}</p>
      </form>

      <p className="mt-6 text-center text-xs font-semibold text-gray-500">
        Didn&apos;t receive a code?{' '}
        {secondsLeft > 0 ? (
          <span className="font-bold text-navy">
            Resend ({mm}:{ss})
          </span>
        ) : (
          <button type="button" onClick={handleResend} className="font-bold text-navy hover:underline">
            Resend
          </button>
        )}
      </p>
    </AuthLayout>
  )
}