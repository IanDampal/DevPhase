import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellIcon, XMarkIcon } from '@heroicons/react/24/solid'

// Pop up shown to guests when they try something that needs an account (saving an item, alerts, profile).
export default function GuestAlertModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function go(path: string) {
    onClose()
    navigate(path)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-alert-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-3xl bg-white px-6 pb-7 pt-8 text-center shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center text-gray-600 hover:text-navy"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy text-gold">
          <BellIcon className="h-8 w-8" />
        </div>

        <h2 id="guest-alert-title" className="mt-5 text-2xl font-extrabold leading-tight text-navy">
          Get Restock &amp; Harvest Alerts
        </h2>
        <p className="mt-3 text-sm font-medium leading-snug text-gray-600">
          Sign in or create a free customer account to receive email notifications when Panika Hub items restock or new
          Hatchery harvests are released.
        </p>

        <button
          type="button"
          onClick={() => go('/')}
          className="mt-6 w-full rounded-full bg-navy py-3.5 text-sm font-bold text-white transition hover:bg-brand"
        >
          Log In &amp; Enable Alerts
        </button>

        <div className="my-3 flex items-center gap-3 text-xs font-semibold text-gray-500">
          <span className="h-px flex-1 bg-gray-300" />
          or
          <span className="h-px flex-1 bg-gray-300" />
        </div>

        <button
          type="button"
          onClick={() => go('/signup')}
          className="w-full rounded-full border-2 border-navy bg-white py-3 text-sm font-bold text-navy transition hover:bg-navy/5"
        >
          Create Account
        </button>
      </div>
    </div>
  )
}