import { useEffect, useState } from 'react'
import { ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { recordExport } from '../../api/adminAudit'
import { useAuth } from '../../context/auth'
import { toISO } from '../../lib/dateRange'
import type { AdminForecastRow } from '../../types'

// While printing, hide everything except the requisition itself (choose "Save as PDF" as the printer).
const PRINT_CSS = `@page { size: A4; margin: 14mm } @media print { body * { visibility: hidden !important } #restock-order, #restock-order * { visibility: visible !important } #restock-order { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important } }`

type Pick = 'urgent' | 'critical' | 'all'

const longDate = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

interface ExportRestockModalProps {
  rows: AdminForecastRow[]
  unitTitle: string // "ALL UNITS"
  seasonName: string
  seasonRange: string
  onClose: () => void
}

export default function ExportRestockModal({ rows, unitTitle, seasonName, seasonRange, onClose }: ExportRestockModalProps) {
  const { user } = useAuth()
  const [pick, setPick] = useState<Pick>('urgent')
  const today = toISO(new Date())

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const urgent = rows.filter((r) => r.status !== 'sufficient')
  const critical = rows.filter((r) => r.status === 'critical')
  const shown = pick === 'urgent' ? urgent : pick === 'critical' ? critical : rows
  const tabs: { id: Pick; label: string }[] = [
    { id: 'urgent', label: `Critical & High Demand Only (${urgent.length})` },
    { id: 'critical', label: `Critical Restock Only (${critical.length})` },
    { id: 'all', label: `All Items (${rows.length})` },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="ero-title" className="relative flex max-h-[92dvh] w-full max-w-xl flex-col rounded-2xl bg-white p-5 shadow-2xl">
        <style>{PRINT_CSS}</style>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>
        <h2 id="ero-title" className="pr-8 text-lg font-extrabold text-gray-900">
          Export Restock Order (PDF)
        </h2>
        <p className="text-[11px] font-medium text-gray-500">Review and download official seasonal replenishment requisition.</p>

        <div role="group" aria-label="What to include" className="mt-3 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={pick === t.id} onClick={() => setPick(t.id)} className={`h-7 rounded-full px-3 text-[10px] font-bold ring-1 transition ${pick === t.id ? 'bg-navy text-white ring-navy' : 'bg-white text-gray-800 ring-gray-300 hover:bg-gray-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl bg-gray-100 p-4">
          <article id="restock-order" className="mx-auto w-full max-w-md bg-white p-5 text-gray-900 shadow-md">
            <header className="border-b border-gray-300 pb-2">
              <p className="text-[8px] font-bold uppercase tracking-wide text-gray-500">MSU Naawan · EDRMO</p>
              <h3 className="mt-0.5 text-[12px] font-extrabold uppercase">Seasonal Restock Requisition Order</h3>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[8px]">
                <dt className="font-bold text-gray-500">Date</dt>
                <dd className="font-semibold">{longDate(today)}</dd>
                <dt className="font-bold text-gray-500">Season</dt>
                <dd className="font-semibold">
                  {seasonName} · {seasonRange}
                </dd>
                <dt className="font-bold text-gray-500">Unit</dt>
                <dd className="font-semibold">{unitTitle}</dd>
              </dl>
            </header>

            <table className="mt-3 w-full text-left text-[8px]">
              <thead>
                <tr className="border-b border-gray-300 font-bold uppercase text-gray-500">
                  <th className="py-1 pr-2">Item / Facility</th>
                  <th className="px-1 py-1">Unit</th>
                  <th className="px-1 py-1">Stock</th>
                  <th className="px-1 py-1">Demand</th>
                  <th className="px-1 py-1">Restock</th>
                  <th className="py-1 pl-1">Order by</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 align-top">
                    <td className="py-1 pr-2 font-bold">{r.name}</td>
                    <td className="px-1 py-1">{r.unitLabel}</td>
                    <td className="px-1 py-1">{r.stockText}</td>
                    <td className="px-1 py-1">{r.demandText}</td>
                    <td className="px-1 py-1 font-bold">{r.restockText}</td>
                    <td className="py-1 pl-1">{r.orderBy || '—'}</td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center font-semibold text-gray-500">
                      Nothing to order for this selection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <p className="mt-2 text-[8px] font-semibold text-gray-500">
              {shown.length} item{shown.length === 1 ? '' : 's'} · {shown.reduce((s, r) => s + r.restockQty, 0).toLocaleString()} units to order
            </p>

            <footer className="mt-6 grid grid-cols-2 gap-6 text-[8px]">
              <div>
                <p className="font-bold text-gray-500">Prepared by</p>
                <p className="mt-5 border-t border-gray-400 pt-1 font-bold">{user?.name ?? 'EDRMO Administrator'}</p>
                <p className="text-gray-500">EDRMO Director</p>
              </div>
              <div>
                <p className="font-bold text-gray-500">Approved by</p>
                <p className="mt-5 border-t border-gray-400 pt-1 text-gray-400">Signature over printed name</p>
              </div>
            </footer>
          </article>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 rounded-full bg-white px-5 text-[11px] font-bold text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={() => {
              void recordExport('Forecast', `Seasonal restock order exported as PDF · ${shown.length} items`)
              window.print()
            }} disabled={shown.length === 0} className="flex h-9 items-center gap-1.5 rounded-full bg-navy px-5 text-[11px] font-bold text-white transition hover:bg-brand disabled:opacity-50">
            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  )
}