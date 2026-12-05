import { useEffect } from 'react'
import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { peso } from '../../lib/format'
import { stampDate, stampTime } from '../../lib/historyFormat'
import type { CustomerPurchase, StaffCustomer } from '../../types'

const PRINT_CSS = `@media print { body * { visibility: hidden !important } #purchase-receipt, #purchase-receipt * { visibility: visible !important } #purchase-receipt { position: fixed; inset: 0; padding: 24px; background: #fff } }`

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-[11px]">
      <span className="font-medium text-gray-400">{label}</span>
      <span className="font-bold text-gray-800">{value}</span>
    </div>
  )
}

// Small receipt pop up opened from "View Receipt".
export default function PurchaseReceiptModal({ purchase, customer, onClose }: { purchase: CustomerPurchase; customer: StaffCustomer; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="pr-title" className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <style>{PRINT_CSS}</style>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>
        <div id="purchase-receipt" className="space-y-2">
          <h2 id="pr-title" className="text-lg font-extrabold text-gray-900">
            Receipt
          </h2>
          <p className="text-[10px] font-semibold text-brand">{purchase.id}</p>
          <div className="space-y-1.5 rounded-xl bg-gray-50 p-3">
            <Row label="Customer" value={customer.name} />
            <Row label="Unit" value={purchase.unit} />
            <Row label="Date" value={`${stampDate(purchase.at)} · ${stampTime(purchase.at)}`} />
            <Row label="Payment" value={purchase.payment} />
          </div>
          <div className="rounded-xl bg-gray-50 p-3">
            <p className="text-[11px] font-extrabold text-gray-900">{purchase.items}</p>
            <p className="text-[9px] font-medium text-gray-400">Qty {purchase.qty}</p>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-2">
            <p className="text-[11px] font-extrabold text-gray-900">Total amount</p>
            <p className="text-xl font-extrabold text-gray-900">{peso(purchase.amount)}</p>
          </div>
        </div>
        <button type="button" onClick={() => window.print()} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-navy py-2.5 text-[11px] font-bold text-white transition hover:bg-brand">
          <PrinterIcon className="h-3.5 w-3.5" />
          Print receipt
        </button>
      </div>
    </div>
  )
}