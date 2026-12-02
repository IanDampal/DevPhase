import { useEffect, useState, type FormEvent } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { createEnterprise } from '../../api/staffTransaction'
import type { Enterprise, PaymentMethod, WorkflowType } from '../../types'

const WORKFLOWS: { value: WorkflowType; label: string }[] = [
  { value: 'pos', label: 'Retail POS & Charge Invoice' },
  { value: 'logging', label: 'Sales Figure Logging' },
]
const PAYMENTS: PaymentMethod[] = ['Cash', 'GCash', 'Salary Deduction']

const inputClass = 'mt-1.5 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

// Pop up for adding a new enterprise (a new tab on the transaction page).
export default function AddEnterpriseModal({ onClose, onAdded }: { onClose: () => void; onAdded: (e: Enterprise) => void }) {
  const [name, setName] = useState('')
  const [label, setLabel] = useState('')
  const [workflow, setWorkflow] = useState<WorkflowType>('pos')
  const [payments, setPayments] = useState<PaymentMethod[]>(['Cash', 'GCash'])
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function togglePayment(p: PaymentMethod) {
    setPayments((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please enter the enterprise / unit name.')
    if (!label.trim()) return setError('Please enter a short ID / label.')
    if (payments.length === 0) return setError('Choose at least one accepted payment method.')
    setSending(true)
    try {
      const created = await createEnterprise({ name, label: label.trim().toUpperCase(), workflow, payments })
      onAdded(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the enterprise. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-eesu-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="add-eesu-title" className="text-lg font-extrabold text-navy">
          Add New EESU Enterprise
        </h2>
        <p className="mt-0.5 pr-8 text-[11px] font-medium leading-snug text-gray-500">
          Add a new income-generating enterprise unit under Economic Enterprise and Services Unit (EESU).
        </p>

        <label htmlFor="eesu-name" className="mt-4 block text-xs font-extrabold text-gray-800">
          Enterprise / Unit Name
        </label>
        <input id="eesu-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Campus Canteen or Agri-Produce" className={inputClass} />

        <label htmlFor="eesu-label" className="mt-3 block text-xs font-extrabold text-gray-800">
          Short ID / Label
        </label>
        <input id="eesu-label" value={label} onChange={(e) => setLabel(e.target.value.toUpperCase())} maxLength={14} placeholder="CANTEEN" className={inputClass} />

        <p className="mt-3 text-xs font-extrabold text-gray-800">Transaction Workflow Type</p>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {WORKFLOWS.map((w) => (
            <button
              key={w.value}
              type="button"
              aria-pressed={workflow === w.value}
              onClick={() => setWorkflow(w.value)}
              className={`rounded-lg px-2 py-2.5 text-[10px] font-bold leading-tight transition ${workflow === w.value ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs font-extrabold text-gray-800">Accepted Payment Methods</p>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {PAYMENTS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={payments.includes(p)}
              onClick={() => togglePayment(p)}
              className={`rounded-lg py-2.5 text-[10px] font-bold transition ${payments.includes(p) ? 'bg-gold text-navy' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              {p}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-5 grid grid-cols-[1fr_2fr] gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Adding...' : 'Add Enterprise'}
          </button>
        </div>
      </form>
    </div>
  )
}