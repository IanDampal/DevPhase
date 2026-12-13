/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import type { ReactNode } from 'react'
import { labelClass } from './FormBits'

const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// "2026-11" -> "November 2026"
export const periodLabel = (period: string) => `${FULL_MONTHS[Number(period.slice(5, 7)) - 1]} ${period.slice(0, 4)}`

export const currentPeriod = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// Billing months to choose from: 2 months back up to 9 months ahead.
export function periodOptions() {
  const now = new Date()
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 2 + i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return { value, label: periodLabel(value) }
  })
}

export const monthsText = (n: number) => `${n} ${n === 1 ? 'month' : 'months'}`

export function CardHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-gray-100 pb-3">
      <h2 className="text-lg font-extrabold text-navy">{title}</h2>
      <p className="text-[11px] font-medium text-gray-500">{subtitle}</p>
    </div>
  )
}

export function FooterNote({ children }: { children: ReactNode }) {
  return <p className="mt-3 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-400">{children}</p>
}

// A small "label above, value below" block used in the preview cards.
export function PreviewItem({ label, value, note, className = '' }: { label: string; value: ReactNode; note?: string; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[9px] font-bold text-gray-500">{label}</p>
      <p className="text-sm font-extrabold text-gray-900">{value}</p>
      {note && <p className="text-[9px] font-medium text-gray-400">{note}</p>}
    </div>
  )
}

interface StepperProps {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (n: number) => void
}

// - 02 + control for whole numbers.
export function Stepper({ label, value, min = 1, max = 12, onChange }: StepperProps) {
  const btn = 'flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold text-gray-700 transition hover:bg-gray-200 disabled:opacity-40 disabled:hover:bg-transparent'
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <div className="mt-1 flex h-9 items-center justify-between rounded-lg bg-gray-100 px-1.5" role="group" aria-label={label}>
        <button type="button" aria-label="Decrease" disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
          −
        </button>
        <span aria-live="polite" className="text-[11px] font-bold text-gray-800">
          {String(value).padStart(2, '0')}
        </span>
        <button type="button" aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
          +
        </button>
      </div>
    </div>
  )
}