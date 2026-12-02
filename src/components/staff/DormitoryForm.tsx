import { useState, type FormEvent } from 'react'
import { submitLodging } from '../../api/staffLodging'
import { peso } from '../../lib/format'
import type { LodgingUnit } from '../../types'
import { Field, inputClass, labelClass, SelectBox } from './FormBits'
import { CardHeader, currentPeriod, FooterNote, money, monthsText, periodLabel, periodOptions, PreviewItem } from './LodgingBits'

type Status = 'Paid' | 'Unpaid'

// Dormitory: record a student's bed rental for one or more months.
export default function DormitoryForm({ unit }: { unit: LodgingUnit }) {
  const [name, setName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [slotPick, setSlotPick] = useState('')
  const [months, setMonths] = useState('1')
  const [period, setPeriod] = useState(currentPeriod())
  const [amountText, setAmountText] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('Paid')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  const slot = unit.slots.find((s) => s.value === slotPick) ?? unit.slots[0]
  const amountShown = amountText ?? money(unit.rate)
  const amount = Number(amountShown.replace(/,/g, ''))
  const n = Number(months)
  const total = Number.isFinite(amount) ? n * amount : 0

  function reset() {
    setName('')
    setStudentId('')
    setSlotPick('')
    setMonths('1')
    setPeriod(currentPeriod())
    setAmountText(null)
    setStatus('Paid')
    setError('')
    setSuccess('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!name.trim() || !studentId.trim()) return setError('Please enter the student name and ID number.')
    if (!Number.isFinite(amount) || amount <= 0) return setError('Please enter the rental amount.')
    setSending(true)
    try {
      const r = await submitLodging({ kind: 'tenant', unitId: unit.id, slot: slot.value, studentName: name, studentId, months: n, period, amount, status })
      setSuccess(`Dormitory record ${r.id} saved: ${name.trim()}, ${peso(r.total)} (${status}).`)
      setName('')
      setStudentId('')
      setMonths('1')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the record. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <form id="dorm-form" onSubmit={handleSubmit} className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Record dormitory figure">
        <CardHeader title="Record Dormitory Figure" subtitle="Enter the student's rental and bedspace details." />
        <div className="mt-4 space-y-3">
          <Field label="Customer / Student Name" htmlFor="dorm-name">
            <input id="dorm-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Juan Miguel Dela Cruz" className={inputClass} />
          </Field>
          <Field label="Student ID" htmlFor="dorm-id">
            <input id="dorm-id" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="2024-01482" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Room / Bed #" htmlFor="dorm-slot">
              <SelectBox id="dorm-slot" value={slot.value} onChange={setSlotPick}>
                {unit.slots.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.value}
                  </option>
                ))}
              </SelectBox>
            </Field>
            <Field label="Quantity (Months / Beds)" htmlFor="dorm-months">
              <SelectBox id="dorm-months" value={months} onChange={setMonths}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {monthsText(m)}
                  </option>
                ))}
              </SelectBox>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Billing Period" htmlFor="dorm-period">
              <SelectBox id="dorm-period" value={period} onChange={setPeriod}>
                {periodOptions().map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </SelectBox>
            </Field>
            <Field label="Rental Amount (₱)" htmlFor="dorm-amount">
              <input id="dorm-amount" inputMode="decimal" value={amountShown} onChange={(e) => setAmountText(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div>
            <p className={`${labelClass} mb-1`}>Payment Status</p>
            <div className="grid grid-cols-2 overflow-hidden rounded-lg bg-gray-100" role="group" aria-label="Payment status">
              {(['Paid', 'Unpaid'] as const).map((s) => (
                <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)} className={`h-9 text-[11px] font-bold transition ${status === s ? 'rounded-lg bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[10px] font-medium text-gray-400">Review the student and bedspace before saving.</p>
        </div>
        <FooterNote>Amounts are in Philippine pesos (PHP).</FooterNote>
      </form>

      <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Dormitory entry preview">
        <CardHeader title="Dormitory Entry Preview" subtitle="Review the figure before saving the record." />
        <div className="mt-4 border-b border-gray-100 pb-3">
          <p className="text-[9px] font-bold tracking-wider text-gray-500">DORMITORY RENTAL</p>
          <p className="text-base font-extrabold text-navy">Student rental summary</p>
        </div>
        <div className="mt-3">
          <p className="text-[9px] font-bold text-gray-500">Student Name</p>
          <p className="text-sm font-extrabold text-gray-900">{name.trim() || '—'}</p>
          <p className="text-[9px] font-medium text-gray-400">Student ID · {studentId.trim() || '—'}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <PreviewItem label="Room / Bed #" value={slot.value} note={slot.note} />
          <PreviewItem label="Period" value={periodLabel(period)} note={monthsText(n)} />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
          <p className="text-[11px] font-extrabold text-gray-800">Payment Status</p>
          <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{status}</span>
        </div>
        <div className="mt-3 rounded-lg bg-gray-100 px-3 py-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-extrabold text-gray-800">Total Amount</p>
            <p className="text-2xl font-extrabold text-navy" aria-live="polite">
              {peso(total)}
            </p>
          </div>
          {n > 1 && (
            <p className="mt-0.5 text-right text-[9px] font-medium text-gray-500">
              {monthsText(n)} × {peso(Number.isFinite(amount) ? amount : 0)}
            </p>
          )}
        </div>
        <p className="mt-3 text-[10px] font-medium text-gray-400">Saved records appear in Transaction History</p>

        {error && (
          <p role="alert" className="mt-2 text-[11px] font-semibold text-red-600">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-2 text-[11px] font-semibold text-emerald-700">
            {success}
          </p>
        )}

        <div className="mt-3 grid grid-cols-[1fr_2.4fr] gap-3">
          <button type="button" onClick={reset} className="h-10 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Clear
          </button>
          <button type="submit" form="dorm-form" disabled={sending} className="h-10 rounded-lg bg-navy text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Saving...' : 'Save Dormitory Figure'}
          </button>
        </div>
      </section>
    </div>
  )
}