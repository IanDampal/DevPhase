import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/solid'
import { useDismiss } from '../../lib/useDismiss'
import type { SimplePayment } from '../../types'
import DateCalendar from './DateCalendar'

// Small pieces shared by the staff forms (harvest log, booking form).
export const inputClass =
  'h-9 w-full rounded-lg bg-gray-100 px-3 text-[11px] font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand disabled:opacity-60 read-only:text-gray-600'
export const labelClass = 'block text-[10px] font-extrabold text-gray-800'

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      <div className="mt-1">{children}</div>
    </div>
  )
}

interface DateFieldProps {
  id: string
  label: string
  value: string
  min: string
  max?: string
  disabled?: boolean
  alignRight?: boolean // open the calendar toward the left, for fields near the right edge
  format: (iso: string) => string
  onChange: (iso: string) => void
}

// Looks like a text box, opens a calendar when clicked.
export function DateField({ id, label, value, min, max, disabled, alignRight, format, onChange }: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${inputClass} mt-1 flex items-center justify-between text-left`}
      >
        <span>{format(value)}</span>
        <ChevronDownIcon className="h-3 w-3 text-gray-500" />
      </button>
      {open && (
        <div className={`absolute top-full z-20 mt-1 ${alignRight ? 'right-0' : 'left-0'}`}>
          <DateCalendar
            value={value}
            min={min}
            max={max}
            onChange={(d) => {
              onChange(d)
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}

const PAYMENTS: SimplePayment[] = ['Cash']

// Cash switch (the only direct payment method).
export function PaymentToggle({ value, onChange }: { value: SimplePayment; onChange: (p: SimplePayment) => void }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-lg bg-gray-100" role="group" aria-label="Payment method">
      {PAYMENTS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={`h-9 text-[11px] font-bold transition ${value === p ? 'rounded-lg bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'}`}
        >
          {p}
        </button>
      ))}
    </div>
  )
}

// Optional e-payment (GCash) reference number, shown next to the Cash payment.
export function ReferenceField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Reference No. (optional)" htmlFor={id}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} maxLength={30} placeholder="e.g. GCash reference no." className={inputClass} />
    </Field>
  )
}

export function SelectBox({ id, value, onChange, children }: { id: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} appearance-none pr-7`}>
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
    </div>
  )
}