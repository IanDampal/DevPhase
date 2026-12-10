import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { getHarvestEntries, getLogProducts, submitHarvest } from '../../api/staffTransaction'
import { MONTHS, toISO } from '../../lib/dateRange'
import { peso } from '../../lib/format'
import { formatDMY, formatDayMonth, trimNumber } from '../../lib/staffFormat'
import type { Enterprise, HarvestEntry, LogProduct, SimplePayment } from '../../types'
import { DateField, Field, inputClass, labelClass, PaymentToggle, ReferenceField, SelectBox } from './FormBits'

const UNITS = ['kg', 'pcs', 'pack', 'box']

// "Sales figure logging" screen: record a sale (no receipt) and see this month's figures.
export default function HarvestLog({ enterprise }: { enterprise: Enterprise }) {
  const today = toISO(new Date())
  const year = new Date().getFullYear()
  const [products, setProducts] = useState<LogProduct[] | null>(null)
  const [entries, setEntries] = useState<HarvestEntry[] | null>(null)

  const [date, setDate] = useState(today)
  const [customer, setCustomer] = useState('')
  const [productPick, setProductPick] = useState('') // product id as text, '' = first product
  const [productText, setProductText] = useState('') // used when the enterprise has no product list
  const [qty, setQty] = useState('')
  const [reference, setReference] = useState('')
  const [unitPick, setUnitPick] = useState<string | null>(null) // null = the product's own unit
  const [pricePick, setPricePick] = useState<string | null>(null) // null = the product's own price
  const [payment, setPayment] = useState<SimplePayment>('Cash')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getLogProducts(enterprise.id), getHarvestEntries(enterprise.id)]).then(([p, e]) => {
      if (cancelled) return
      setProducts(p)
      setEntries(e)
    })
    return () => {
      cancelled = true
    }
  }, [enterprise.id])

  const hasList = (products?.length ?? 0) > 0
  const product = hasList ? (products!.find((p) => String(p.id) === productPick) ?? products![0]) : undefined
  const unit = unitPick ?? product?.unit ?? 'kg'
  const priceText = pricePick ?? (product ? product.price.toFixed(2) : '')
  const qtyNum = Number(qty)
  const priceNum = Number(priceText.replace(/,/g, ''))
  const total = Number.isFinite(qtyNum) && Number.isFinite(priceNum) ? Math.max(0, qtyNum) * Math.max(0, priceNum) : 0

  function chooseProduct(id: string) {
    setProductPick(id)
    setUnitPick(null) // a new product brings its own unit and price
    setPricePick(null)
  }

  const monthPrefix = today.slice(0, 7)
  const monthRows = useMemo(
    () =>
      (entries ?? [])
        .filter((e) => e.date.startsWith(monthPrefix))
        .map((e, i) => ({ e, i }))
        .sort((a, b) => (a.e.date < b.e.date ? 1 : a.e.date > b.e.date ? -1 : a.i - b.i)) // newest day first, keeping the saved order inside a day
        .map(({ e }) => e),
    [entries, monthPrefix],
  )
  const todayTotal = monthRows.filter((e) => e.date === today).reduce((sum, e) => sum + e.amount, 0)
  const todayCount = monthRows.filter((e) => e.date === today).length
  const unpaid = monthRows.filter((e) => !e.payment).length

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    const name = product?.name ?? productText.trim()
    if (!name) return setError('Please enter the product.')
    if (!(qtyNum > 0)) return setError('Please enter a quantity more than 0.')
    if (!Number.isFinite(priceNum) || priceNum < 0 || priceText.trim() === '') return setError('Please enter a valid unit price.')
    setSending(true)
    try {
      const saved = await submitHarvest({ enterpriseId: enterprise.id, date, customer, product: name, qty: qtyNum, unit, unitPrice: priceNum, payment, reference })
      setEntries((list) => [saved, ...(list ?? [])])
      setCustomer('')
      setQty('')
      setReference('')
      const inMonth = saved.date.startsWith(monthPrefix)
      setSuccess(`Saved: ${saved.product}, ${peso(saved.amount)}${inMonth ? '.' : ` (recorded under ${MONTHS[Number(saved.date.slice(5, 7)) - 1]} ${saved.date.slice(0, 4)}).`}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the figure. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const unitOptions = Array.from(new Set([...UNITS, unit]))

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Log harvest sale figure">
        <h2 className="text-lg font-extrabold text-navy">Log Harvest Sale Figure</h2>
        <p className="text-[11px] font-medium text-gray-500">Record a {enterprise.name.toLowerCase()} sale and its payment.</p>

        <div className="mt-4 space-y-3">
          <DateField id="harvest-date" label="Date" value={date} min={`${year - 1}-01-01`} max={today} format={formatDMY} onChange={setDate} />

          <Field label="Customer Name" htmlFor="harvest-customer">
            <input id="harvest-customer" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Enter customer name" className={inputClass} />
          </Field>

          <Field label={`${enterprise.name} Product`} htmlFor="harvest-product">
            {hasList ? (
              <SelectBox id="harvest-product" value={String(product?.id ?? '')} onChange={chooseProduct}>
                {products!.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </SelectBox>
            ) : (
              <input id="harvest-product" value={productText} onChange={(e) => setProductText(e.target.value)} placeholder="Enter product" className={inputClass} />
            )}
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="harvest-qty" className={labelClass}>
                Quantity &amp; Unit
              </label>
              <div className="mt-1 grid grid-cols-[1fr_auto] gap-2">
                <input id="harvest-qty" type="number" min="0" step="any" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" className={inputClass} />
                <label className="relative">
                  <span className="sr-only">Unit</span>
                  <select value={unit} onChange={(e) => setUnitPick(e.target.value)} className={`${inputClass} w-[4.5rem] appearance-none pr-6`}>
                    {unitOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <svg aria-hidden className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                  </svg>
                </label>
              </div>
            </div>
            <Field label="Unit Price (₱)" htmlFor="harvest-price">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-gray-500">₱</span>
                <input id="harvest-price" inputMode="decimal" value={priceText} onChange={(e) => setPricePick(e.target.value)} placeholder="0.00" className={`${inputClass} pl-6`} />
              </div>
            </Field>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2.5" aria-live="polite">
            <div>
              <p className="text-[10px] font-extrabold text-gray-600">Total Amount</p>
              <p className="text-[9px] font-medium text-gray-500">
                {trimNumber(Number.isFinite(qtyNum) ? qtyNum : 0)} {unit} × {peso(Number.isFinite(priceNum) ? priceNum : 0)}
              </p>
            </div>
            <p className="text-xl font-extrabold text-navy">{peso(total)}</p>
          </div>

          <div>
            <p className={`${labelClass} mb-1`}>Payment Method</p>
            <PaymentToggle value={payment} onChange={setPayment} />
          </div>

          <ReferenceField id="harvest-ref" value={reference} onChange={setReference} />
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

        <button type="submit" disabled={sending} className="mt-4 h-10 w-full rounded-lg bg-navy text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
          {sending ? 'Saving...' : 'Save Harvest Figure'}
        </button>
      </form>

      <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Active month harvest figures">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-navy">Active Month Harvest Figures</h2>
            <p className="text-[11px] font-medium text-gray-500">
              {monthRows.length} recorded {monthRows.length === 1 ? 'sale' : 'sales'}
              {unpaid > 0 && ` · Payment not recorded for ${unpaid}`}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700">
            {MONTHS[new Date().getMonth()]} {year}
          </span>
        </div>

        <div className="mt-3 max-h-[28rem] overflow-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-[11px]">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b border-gray-200 text-[10px] font-bold text-gray-500">
                <th className="py-2 pr-2 font-bold">Date</th>
                <th className="py-2 pr-2 font-bold">Customer</th>
                <th className="py-2 pr-2 font-bold">Product</th>
                <th className="py-2 pr-2 font-bold">Qty</th>
                <th className="py-2 pr-2 font-bold">Payment</th>
                <th className="py-2 text-right font-bold">Amount (₱)</th>
              </tr>
            </thead>
            <tbody>
              {!entries && (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-semibold text-gray-500">
                    Loading figures...
                  </td>
                </tr>
              )}
              {entries && monthRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-semibold text-gray-500">
                    No sales recorded this month yet.
                  </td>
                </tr>
              )}
              {monthRows.map((e) => (
                <tr key={e.id} className="border-b border-gray-100 font-medium text-gray-700">
                  <td className="py-3 pr-2 text-[10px] text-gray-500">{formatDayMonth(e.date)}</td>
                  <td className="py-3 pr-2 font-bold">{e.customer || '--'}</td>
                  <td className="py-3 pr-2">{e.product}</td>
                  <td className="py-3 pr-2">
                    {trimNumber(e.qty)} {e.unit}
                  </td>
                  <td className="py-3 pr-2 text-gray-400">{e.payment ?? '--'}</td>
                  <td className="py-3 text-right font-extrabold text-navy">{peso(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-2 flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2.5">
          <div>
            <p className="text-[11px] font-extrabold text-gray-800">Today&apos;s Total</p>
            <p className="text-[9px] font-medium text-gray-500">
              {todayCount} {todayCount === 1 ? 'sale' : 'sales'} today
            </p>
          </div>
          <p className="text-lg font-extrabold text-navy">{peso(todayTotal)}</p>
        </div>
      </section>
    </div>
  )
}