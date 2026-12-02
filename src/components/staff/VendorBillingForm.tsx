import { useState, type FormEvent } from 'react'
import { submitLodging } from '../../api/staffLodging'
import { peso } from '../../lib/format'
import type { LodgingUnit, StallChannel } from '../../types'
import { Field, inputClass, labelClass, SelectBox } from './FormBits'
import { CardHeader, currentPeriod, FooterNote, money, monthsText, periodLabel, periodOptions, PreviewItem } from './LodgingBits'

const CHANNELS: { value: StallChannel; label: string }[] = [
  { value: 'Billed', label: 'Billed' },
  { value: 'GCash', label: 'GCash • EDRMO' },
  { value: 'Cash', label: 'Cash • Cashier' },
]

// While the statement is printed, hide everything except the statement itself.
const PRINT_CSS = `@media print { body * { visibility: hidden !important } #billing-statement, #billing-statement * { visibility: visible !important } #billing-statement { position: fixed; inset: 0; padding: 24px; background: #fff } }`

// Vendor stalls: monthly rent and utilities, with a billing statement that can be printed.
export default function VendorBillingForm({ unit }: { unit: LodgingUnit }) {
  const [vendor, setVendor] = useState('')
  const [slotPick, setSlotPick] = useState('')
  const [months, setMonths] = useState('1')
  const [period, setPeriod] = useState(currentPeriod())
  const [amountText, setAmountText] = useState<string | null>(null)
  const [channel, setChannel] = useState<StallChannel>('Billed')
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  const slot = unit.slots.some((s) => s.value === slotPick) ? slotPick : (unit.slots[0]?.value ?? '')
  const amountShown = amountText ?? money(unit.rate)
  const amount = Number(amountShown.replace(/,/g, ''))
  const n = Math.floor(Number(months))
  const total = Number.isFinite(amount) && n >= 1 ? n * amount : 0
  const safeAmount = Number.isFinite(amount) ? amount : 0

  function reset() {
    setVendor('')
    setSlotPick('')
    setMonths('1')
    setPeriod(currentPeriod())
    setAmountText(null)
    setChannel('Billed')
    setReference('')
    setError('')
    setSuccess('')
  }

  function validate() {
    if (!vendor.trim()) return 'Please enter the vendor name.'
    if (!(n >= 1)) return 'Quantity must be at least 1 month.'
    if (!Number.isFinite(amount) || amount <= 0) return 'Please enter the rent and utilities amount.'
    return ''
  }

  async function save(issued: boolean) {
    setError('')
    setSuccess('')
    const problem = validate()
    if (problem) return setError(problem)
    if (issued) window.print() // print the statement first, while it is still on screen
    setSending(true)
    try {
      const r = await submitLodging({ kind: 'stall', unitId: unit.id, slot, vendor, months: n, period, amount, channel, reference, issued })
      setSuccess(`${issued ? 'Billing statement issued' : 'Vendor record saved'}: ${r.reference}, ${vendor.trim()}, ${peso(r.total)}.`)
      setVendor('')
      setMonths('1')
      setReference('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the record. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void save(false)
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <style>{PRINT_CSS}</style>
      <form id="vendor-form" onSubmit={handleSubmit} className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Record vendor billing">
        <CardHeader title="Record Vendor Billing" subtitle="Enter the vendor details and monthly stall charges." />
        <div className="mt-4 space-y-3">
          <Field label="Customer / Vendor Name" htmlFor="vb-name">
            <input id="vb-name" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="e.g. Campus Bites" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stall #" htmlFor="vb-stall">
              <SelectBox id="vb-stall" value={slot} onChange={setSlotPick}>
                {unit.slots.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.value}
                  </option>
                ))}
              </SelectBox>
            </Field>
            <Field label="Quantity (Months)" htmlFor="vb-months">
              <input id="vb-months" type="number" min="1" max="12" step="1" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Billing Month" htmlFor="vb-period">
              <SelectBox id="vb-period" value={period} onChange={setPeriod}>
                {periodOptions().map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </SelectBox>
            </Field>
            <Field label="Rent & Utilities (₱)" htmlFor="vb-amount">
              <input id="vb-amount" inputMode="decimal" value={amountShown} onChange={(e) => setAmountText(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div>
            <p className={`${labelClass} mb-1`}>Payment Channel</p>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-gray-100 p-1" role="group" aria-label="Payment channel">
              {CHANNELS.map((c) => (
                <button key={c.value} type="button" aria-pressed={channel === c.value} onClick={() => setChannel(c.value)} className={`h-8 rounded-md text-[10px] font-bold transition ${channel === c.value ? 'bg-navy text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Reference #" htmlFor="vb-ref">
            <input id="vb-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="SI-261105 (leave blank to generate)" className={inputClass} />
          </Field>
          <p className="text-[10px] font-medium text-gray-400">Use the reference number on the issued billing statement.</p>
        </div>
        <FooterNote>Amounts are in Philippine pesos (PHP).</FooterNote>
      </form>

      <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Billing statement preview">
        <CardHeader title="Billing Statement Preview" subtitle="Review the statement before issuing or saving." />
        <div id="billing-statement" className="mt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold tracking-wider text-gray-500">STATEMENT OF ACCOUNT</p>
              <p className="text-base font-extrabold text-navy">Vendor Stall Billing</p>
            </div>
            <span className="rounded-full border border-gray-300 px-3 py-0.5 text-[10px] font-bold text-gray-600">{channel}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <PreviewItem label="Vendor" value={vendor.trim() || '—'} />
            <PreviewItem label="Stall #" value={slot} />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <PreviewItem label="Billing Period" value={periodLabel(period)} />
            <p className="text-[10px] font-medium text-gray-500">{n >= 1 ? monthsText(n) : '—'}</p>
          </div>
          <div className="mt-3 border-t border-gray-100 pt-3">
            <p className="text-[10px] font-extrabold text-gray-800">Breakdown</p>
            <div className="mt-1 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-gray-700">Rent &amp; utilities</p>
                <p className="text-[9px] font-medium text-gray-400">
                  {n >= 1 ? monthsText(n) : '0 months'} × {peso(safeAmount)}
                </p>
              </div>
              <p className="text-[11px] font-bold text-gray-700">{peso(total)}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-100 px-3 py-3">
            <p className="text-[11px] font-extrabold text-gray-800">Total Due</p>
            <p className="text-2xl font-extrabold text-navy" aria-live="polite">
              {peso(total)}
            </p>
          </div>
        </div>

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

        <div className="mt-3 space-y-2">
          <button type="button" disabled={sending} onClick={() => void save(true)} className="h-10 w-full rounded-lg border border-navy text-xs font-bold text-navy transition hover:bg-navy/5 disabled:opacity-60">
            Print / Issue Billing Statement
          </button>
          <div className="grid grid-cols-[1fr_2.4fr] gap-3">
            <button type="button" onClick={reset} className="h-10 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
              Clear
            </button>
            <button type="submit" form="vendor-form" disabled={sending} className="h-10 rounded-lg bg-navy text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
              {sending ? 'Saving...' : 'Save Vendor Record'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}