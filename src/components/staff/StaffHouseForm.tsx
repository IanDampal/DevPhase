import { useState, type FormEvent } from 'react'
import { submitLodging } from '../../api/staffLodging'
import { peso } from '../../lib/format'
import type { LodgingUnit } from '../../types'
import { Field, inputClass, SelectBox } from './FormBits'
import { CardHeader, FooterNote, money, monthsText, PreviewItem, Stepper } from './LodgingBits'

// Staff house rental: the cost is deducted from the employee's salary (payment mode is always Salary Deduction).
export default function StaffHouseForm({ unit }: { unit: LodgingUnit }) {
  const [name, setName] = useState('')
  const [empId, setEmpId] = useState('')
  const [slotPick, setSlotPick] = useState('')
  const [months, setMonths] = useState(1)
  const [rateText, setRateText] = useState<string | null>(null) // null = the unit's default rate
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  const slot = unit.slots.some((s) => s.value === slotPick) ? slotPick : (unit.slots[0]?.value ?? '')
  const rateShown = rateText ?? money(unit.rate)
  const rate = Number(rateShown.replace(/,/g, ''))
  const total = Number.isFinite(rate) ? months * rate : 0

  function reset() {
    setName('')
    setEmpId('')
    setSlotPick('')
    setMonths(1)
    setRateText(null)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!name.trim() || !empId.trim()) return setError('Please enter the employee name and ID number.')
    if (!Number.isFinite(rate) || rate <= 0) return setError('Please enter the monthly rate.')
    setSending(true)
    try {
      const r = await submitLodging({ kind: 'salary', unitId: unit.id, slot, employeeName: name, employeeId: empId, months, rate })
      setSuccess(`Deduction record ${r.id} saved: ${name.trim()}, ${peso(r.total)}.`)
      setName('')
      setEmpId('')
      setMonths(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the record. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <form id="sh-form" onSubmit={handleSubmit} className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Log staff house deduction">
        <CardHeader title="Log Staff House Deduction" subtitle="Enter the employee and staff house rental details." />
        <div className="mt-4 space-y-3">
          <Field label="Customer / Employee Name" htmlFor="sh-name">
            <input id="sh-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria L. Santos" className={inputClass} />
          </Field>
          <Field label="Employee ID #" htmlFor="sh-id">
            <input id="sh-id" value={empId} onChange={(e) => setEmpId(e.target.value)} placeholder="EMP-2026-001" className={inputClass} />
          </Field>
          <Field label="Unit #" htmlFor="sh-unit">
            <SelectBox id="sh-unit" value={slot} onChange={setSlotPick}>
              {unit.slots.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.value}
                </option>
              ))}
            </SelectBox>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Stepper label="Quantity (Months)" value={months} onChange={setMonths} />
            <Field label="Monthly Rate (₱)" htmlFor="sh-rate">
              <input id="sh-rate" inputMode="decimal" value={rateShown} onChange={(e) => setRateText(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2.5">
            <div>
              <p className="text-[9px] font-bold text-gray-500">Payment Mode</p>
              <p className="text-sm font-extrabold text-gray-900">Salary Deduction</p>
            </div>
            <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-[9px] font-bold text-gray-500">Locked</span>
          </div>
        </div>
        <FooterNote>Payment mode is fixed for staff house rentals.</FooterNote>
      </form>

      <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Payroll deduction preview">
        <CardHeader title="Payroll Deduction Preview" subtitle="Review the details before saving the deduction." />
        <div className="mt-4">
          <p className="text-[9px] font-bold text-gray-500">Employee Name &amp; ID</p>
          <p className="text-base font-extrabold text-navy">{name.trim() || '—'}</p>
          <p className="text-[10px] font-medium text-gray-500">{empId.trim() || '—'}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-gray-100 p-3">
          <PreviewItem label="Unit #" value={slot} />
          <PreviewItem label="Months" value={`${String(months).padStart(2, '0')} ${months === 1 ? 'Month' : 'Months'}`} className="border-l border-gray-300 pl-3" />
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-gray-500">
          <span>Monthly rate</span>
          <span className="font-bold text-gray-700">{peso(Number.isFinite(rate) ? rate : 0)}</span>
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-gray-100 pt-3">
          <div>
            <p className="text-[11px] font-extrabold text-gray-800">Total Salary Deduction</p>
            <p className="text-[9px] font-medium text-gray-500">
              {monthsText(months)} × {peso(Number.isFinite(rate) ? rate : 0)} monthly rate
            </p>
          </div>
          <p className="text-2xl font-extrabold text-navy" aria-live="polite">
            {peso(total)}
          </p>
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-gold/25 px-3 py-2.5 text-[10px] font-bold text-gray-800">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          Queued for Monthly Payroll Deduction
        </p>

        {error && (
          <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-3 text-[11px] font-semibold text-emerald-700">
            {success}
          </p>
        )}

        <div className="mt-3 grid grid-cols-[1fr_2.4fr] gap-3">
          <button type="button" onClick={reset} className="h-10 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Clear
          </button>
          <button type="submit" form="sh-form" disabled={sending} className="h-10 rounded-lg bg-navy text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Saving...' : 'Save Deduction Record'}
          </button>
        </div>
      </section>
    </div>
  )
}