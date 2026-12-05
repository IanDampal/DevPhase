import { useEffect, useState, type FormEvent } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { registerCustomer } from '../../api/staffCustomers'
import { COUPON_THRESHOLD } from '../../lib/customers'
import { peso } from '../../lib/format'
import type { CustomerType, StaffCustomer } from '../../types'

const TYPES: CustomerType[] = ['Student', 'University Employee', 'External / Vendor']
const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'
const labelClass = 'text-[11px] font-extrabold text-gray-800'

// Pop up for creating a customer profile.
export default function RegisterCustomerModal({ onClose, onRegistered }: { onClose: () => void; onRegistered: (c: StaffCustomer) => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState<CustomerType>('Student')
  const [idNumber, setIdNumber] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please enter the full name.')
    if (!idNumber.trim()) return setError('Please enter the ID number.')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Please enter a valid email address.')
    if (mobile.replace(/\D/g, '').length < 10) return setError('Please enter a valid mobile number.')
    setSending(true)
    try {
      const created = await registerCustomer({ name, type, idNumber, email, mobile })
      onRegistered(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register the customer. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="reg-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>
        <h2 id="reg-title" className="text-lg font-extrabold text-gray-900">
          Register Customer
        </h2>
        <p className="text-[11px] font-medium text-gray-400">Create a customer profile to track yearly purchases and coupon eligibility.</p>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="rc-name" className={labelClass}>
              Full Name
            </label>
            <input id="rc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Maria Clara Santos" className={inputClass} />
          </div>
          <div>
            <p className={labelClass}>Customer Type</p>
            <div className="mt-1 grid grid-cols-3 gap-2" role="group" aria-label="Customer type">
              {TYPES.map((t) => (
                <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`rounded-lg px-1 py-2.5 text-[10px] font-bold transition ${type === t ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="rc-id" className={labelClass}>
              ID Number
            </label>
            <input id="rc-id" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="2026-00412 or Employee ID" className={inputClass} />
          </div>
          <div>
            <label htmlFor="rc-email" className={labelClass}>
              Email Address
            </label>
            <input id="rc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="maria.santos@email.com" className={inputClass} />
          </div>
          <div>
            <label htmlFor="rc-mobile" className={labelClass}>
              Mobile Number
            </label>
            <input id="rc-mobile" type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="0917 123 4567" className={inputClass} />
          </div>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-[10px] font-semibold text-amber-800">Automatically tracks yearly spend toward the {peso(COUPON_THRESHOLD)} coupon &amp; giveaway threshold.</p>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">
            {error}
          </p>
        )}
        <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
          <button type="button" onClick={onClose} className="rounded-full bg-gray-100 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-200">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-full bg-navy py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Registering...' : 'Register Customer'}
          </button>
        </div>
      </form>
    </div>
  )
}