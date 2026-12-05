import { useEffect, useState } from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'

// Asks "are you sure" before something is deleted for good.
export default function ConfirmDeleteModal({ message, onCancel, onConfirm }: { message: string; onCancel: () => void; onConfirm: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="cd-title" aria-describedby="cd-text" className="w-full max-w-xs rounded-2xl bg-white p-6 text-center shadow-2xl">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ExclamationTriangleIcon className="h-6 w-6" />
        </span>
        <h2 id="cd-title" className="mt-3 text-base font-extrabold text-gray-900">
          Delete this item?
        </h2>
        <p id="cd-text" className="mt-1 text-[11px] font-medium text-gray-500">
          {message}
        </p>
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-center gap-2">
          <button type="button" onClick={onCancel} className="h-9 rounded-full bg-white px-6 text-[11px] font-bold text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={confirm} disabled={busy} className="h-9 rounded-full bg-red-600 px-6 text-[11px] font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
            {busy ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}