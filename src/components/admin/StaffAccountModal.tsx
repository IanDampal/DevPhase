import { useEffect, useState, type FormEvent } from 'react'
import { ArrowPathIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { createStaffAccount, updateStaffAccount } from '../../api/adminStaffAccounts'
import { AREAS, ROLES } from '../../lib/staffAccounts'
import Toggle from '../Toggle'
import type { StaffAccount, StaffAccountInput } from '../../types'

// A readable temporary password such as "EDRMO#4821". The real backend generates it and e-mails it to the new staff member.
const newPassword = () => `EDRMO#${1000 + Math.floor(Math.random() * 9000)}`

const inputClass = 'mt-1.5 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

// Pop up for adding a staff account, or editing one when "account" is given.
export default function StaffAccountModal({ account, onClose, onSaved }: { account?: StaffAccount; onClose: () => void; onSaved: () => void }) {
  const editing = Boolean(account)
  const [form, setForm] = useState<StaffAccountInput>({
    name: account?.name ?? '',
    email: account?.email ?? '',
    role: account?.role ?? 'Staff',
    area: account?.area ?? AREAS[1],
    status: account?.status ?? 'Active',
  })
  const [password, setPassword] = useState(newPassword)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const set = <K extends keyof StaffAccountInput>(k: K, v: StaffAccountInput[K]) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      if (account) await updateStaffAccount(account.id, form)
      else await createStaffAccount(form)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setSending(false)
    }
  }

  // The one Director account keeps its role; new accounts are Unit Managers or Staff.
  const roles = account?.role === 'Director' ? ROLES : ROLES.filter((r) => r !== 'Director')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="sa-title" className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>
        <h2 id="sa-title" className="text-lg font-extrabold text-gray-900">
          {editing ? 'Edit Staff Account' : 'Add Staff Account'}
        </h2>
        <p className="text-[11px] font-medium text-gray-500">{editing ? 'Update this person’s details, role and IGP unit.' : 'Create a new system user and assign their role and IGP unit.'}</p>

        <div className="mt-4 space-y-3">
          <label className="block text-[10px] font-bold text-gray-700">
            Full Name
            <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Clarissa Mendoza" className={inputClass} />
          </label>
          <label className="block text-[10px] font-bold text-gray-700">
            Institutional Email
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="name@msunaawan.edu.ph" className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-[10px] font-bold text-gray-700">
              Assigned Role
              <select value={form.role} onChange={(e) => set('role', e.target.value as StaffAccountInput['role'])} disabled={account?.role === 'Director'} className={inputClass}>
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className="block text-[10px] font-bold text-gray-700">
              Assigned IGP Unit
              <select value={form.area} onChange={(e) => set('area', e.target.value)} className={inputClass}>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>
          {!editing && (
            <div className="text-[10px] font-bold text-gray-700">
              <label htmlFor="sa-temp-password">Temporary Password</label>
              <div className="relative">
                <input id="sa-temp-password" value={password} readOnly className={`${inputClass} pr-10`} />
                <button type="button" onClick={() => setPassword(newPassword())} aria-label="Generate a new temporary password" className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 rounded-full p-1.5 text-gray-500 hover:bg-gray-200">
                  <ArrowPathIcon className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[9px] font-medium text-gray-400">The staff member must change it the first time they sign in.</p>
            </div>
          )}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
            <span className="text-[10px] font-bold text-gray-700">
              Account Status: <span className={form.status === 'Active' ? 'text-emerald-700' : 'text-gray-500'}>{form.status}</span>
            </span>
            <Toggle checked={form.status === 'Active'} onChange={(on) => set('status', on ? 'Active' : 'Inactive')} label="Account active" />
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
            {sending ? 'Saving...' : editing ? 'Save Changes' : 'Create Account'}
          </button>
        </div>
      </form>
    </div>
  )
}