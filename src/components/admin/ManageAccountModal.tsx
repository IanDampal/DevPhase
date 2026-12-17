import { useEffect, useState, type FormEvent } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { getAccountProfile, updateAccount } from '../../api/adminCustomers'
import { peso } from '../../lib/format'
import Toggle from '../Toggle'
import type { AdminAccountProfile, AdminAccountUpdate, CustomerType } from '../../types'

const TYPES: CustomerType[] = ['Student', 'University Employee', 'External / Vendor']
const inputClass = 'mt-1.5 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

function Form({ profile, onClose, onSaved, onDelete }: { profile: AdminAccountProfile; onClose: () => void; onSaved: () => void; onDelete: () => void }) {
  const a = profile.account
  const [form, setForm] = useState<AdminAccountUpdate>({ name: a.name, email: a.email, type: a.type, claimed: a.claimed })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const set = <K extends keyof AdminAccountUpdate>(k: K, v: AdminAccountUpdate[K]) => setForm((f) => ({ ...f, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      await updateAccount(a.id, form)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="ma-title" className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
      <button type="button" onClick={onDelete} aria-label={`Delete ${a.name}`} className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-600 hover:bg-red-100">
        <TrashIcon className="h-4 w-4" />
      </button>
      <h2 id="ma-title" className="pr-8 text-lg font-extrabold text-gray-900">
        Manage Customer Account
      </h2>
      <p className="text-[11px] font-medium text-gray-500">Update registered profile details or issue yearly giveaway coupon.</p>

      <div className="mt-4 space-y-3">
        <label className="block text-[10px] font-bold text-gray-700">
          Account ID
          <input value={a.id} readOnly className={`${inputClass} text-gray-500`} />
        </label>
        <label className="block text-[10px] font-bold text-gray-700">
          Full Name
          <input value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} />
        </label>
        <label className="block text-[10px] font-bold text-gray-700">
          Email Address
          <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} />
        </label>
        <label className="block text-[10px] font-bold text-gray-700">
          Customer Role
          <select value={form.type} onChange={(e) => set('type', e.target.value as CustomerType)} className={inputClass}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <div className="rounded-xl bg-yellow-50 p-3 ring-1 ring-yellow-200">
          <p className="text-[10px] font-extrabold text-yellow-900">Yearly Giveaway Eligibility</p>
          <p className="mt-0.5 text-[10px] font-semibold text-yellow-800">
            {profile.year} Spent: {peso(a.yearSpent)} {a.qualified ? `(Qualified for ≥ ${peso(profile.threshold)} threshold)` : `(Not yet at the ${peso(profile.threshold)} threshold)`}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold text-gray-700">Mark Giveaway Coupon Claimed</span>
            <Toggle checked={form.claimed} onChange={(on) => set('claimed', on)} label="Mark giveaway coupon claimed" />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="h-9 rounded-full bg-white px-5 text-[11px] font-bold text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={sending} className="h-9 rounded-full bg-navy px-5 text-[11px] font-bold text-white transition hover:bg-brand disabled:opacity-60">
          {sending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

// Pop up for editing one customer account, giving out the yearly coupon, or starting a delete.
export default function ManageAccountModal({ id, onClose, onSaved, onDelete }: { id: string; onClose: () => void; onSaved: () => void; onDelete: (id: string, name: string) => void }) {
  const [state, setState] = useState<{ id: string; data: AdminAccountProfile | null } | null>(null)

  useEffect(() => {
    let cancelled = false
    getAccountProfile(id).then((data) => !cancelled && setState({ id, data }))
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const data = state?.id === id ? state.data : undefined

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {data ? (
        <Form profile={data} onClose={onClose} onSaved={onSaved} onDelete={() => onDelete(data.account.id, data.account.name)} />
      ) : (
        <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
            <XMarkIcon className="h-4 w-4" />
          </button>
          <p className="py-12 text-center text-xs font-semibold text-gray-500">{data === undefined ? 'Loading account...' : 'This account no longer exists.'}</p>
        </div>
      )}
    </div>
  )
}