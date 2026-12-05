import { ArrowDownTrayIcon, PrinterIcon } from '@heroicons/react/24/outline'
import { peso } from '../../lib/format'
import { receiptText } from '../../lib/history'
import { stampDate, stampTime } from '../../lib/historyFormat'
import type { HistoryTransaction } from '../../types'

// While printing, hide everything except the receipt.
const PRINT_CSS = `@media print { body * { visibility: hidden !important } #history-print, #history-print * { visibility: visible !important } #history-print { position: fixed; inset: 0; padding: 24px; background: #fff } }`

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[10px]">
      <span className="font-medium text-gray-400">{label}</span>
      <span className="text-right font-bold text-gray-800">
        {value}
        {sub && <span className="block font-medium text-gray-400">{sub}</span>}
      </span>
    </div>
  )
}

// Right side card: receipt preview (for sales) or logged figure summary (for records).
export default function HistoryDetails({ t }: { t: HistoryTransaction | undefined }) {
  if (!t) {
    return (
      <aside className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Details">
        <h2 className="text-lg font-extrabold text-gray-900">Transaction Details</h2>
        <p className="mt-6 text-center text-[11px] font-semibold text-gray-500">Select a transaction to see its details.</p>
      </aside>
    )
  }

  const isReceipt = t.kind === 'receipt'
  const date = stampDate(t.at)
  const time = stampTime(t.at)

  function download() {
    if (!t) return
    const blob = new Blob([receiptText(t, date, time, peso)], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${t.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <aside className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Details">
      <style>{PRINT_CSS}</style>
      <div id="history-print">
        <h2 className="text-lg font-extrabold text-gray-900">{isReceipt ? 'Transaction Details' : 'Record Details'}</h2>
        <p className="text-[10px] font-semibold text-brand">{isReceipt ? 'Receipt preview' : 'Logged figure summary'}</p>

        <div className="mt-3 space-y-1.5 rounded-xl bg-gray-50 p-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[8px] font-bold tracking-wider text-gray-400">{isReceipt ? 'RECEIPT ID' : 'LOG ID'}</p>
              <p className="text-lg font-extrabold text-gray-900">{t.id}</p>
            </div>
            <span className={`rounded-full px-3 py-0.5 text-[9px] font-bold ${t.statusTone === 'green' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{t.statusLabel}</span>
          </div>
          <Row label="Unit" value={t.unitName} />
          <Row label="Date" value={date} sub={time} />
          {isReceipt ? <Row label="Customer" value={t.customer || '--'} /> : <Row label="Staff" value={t.staff} />}
        </div>

        <p className="mt-4 text-[11px] font-extrabold text-gray-900">{t.breakdownTitle}</p>
        <ul className="mt-1.5 space-y-1.5">
          {t.lines.map((l) => (
            <li key={l.label} className="rounded-xl bg-gray-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-gray-900">{l.label}</p>
                {isReceipt && <p className="text-[11px] font-extrabold text-gray-900">{peso(l.amount)}</p>}
              </div>
              <p className="text-[9px] font-medium text-gray-400">{l.sub}</p>
              {!isReceipt && (
                <div className="mt-1.5 flex items-center justify-between text-[9px]">
                  <span className="font-medium text-gray-400">Line total</span>
                  <span className="font-extrabold text-gray-900">{peso(l.amount)}</span>
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-3 space-y-1">
          {isReceipt ? (
            <>
              <Row label="Subtotal" value={peso(t.amount + t.discount)} />
              <Row label="Discount" value={peso(t.discount)} />
            </>
          ) : (
            <Row label="Payment Method" value={t.payment} />
          )}
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-2">
          <p className="text-[11px] font-extrabold text-gray-900">Total amount</p>
          <p className="text-xl font-extrabold text-gray-900">{peso(t.amount)}</p>
        </div>

        {isReceipt && (
          <div className="mt-2 rounded-xl bg-gray-50 p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-extrabold text-gray-900">{t.payment}</p>
              {t.reference && <p className="text-[9px] font-semibold text-gray-400">Ref: {t.reference}</p>}
            </div>
            <p className="text-[9px] font-medium text-gray-400">Processed by {t.staff}</p>
          </div>
        )}
      </div>

      <div className={`mt-3 grid gap-2 ${isReceipt ? 'grid-cols-[1.3fr_1fr]' : 'grid-cols-1'}`}>
        <button type="button" onClick={() => window.print()} className="flex items-center justify-center gap-1.5 rounded-full bg-navy py-2.5 text-[11px] font-bold text-white transition hover:bg-brand">
          <PrinterIcon className="h-3.5 w-3.5" />
          {isReceipt ? 'Print receipt' : 'Print Record'}
        </button>
        {isReceipt && (
          <button type="button" onClick={download} className="flex items-center justify-center gap-1.5 rounded-full bg-gray-100 py-2.5 text-[11px] font-bold text-gray-800 transition hover:bg-gray-200">
            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
            Download
          </button>
        )}
      </div>
    </aside>
  )
}