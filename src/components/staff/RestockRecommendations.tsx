import { useState } from 'react'
import type { RestockItem, RestockRecommendation } from '../../types'
import { requestedItemIds } from '../../api/staffDashboard'
import RestockRequestModal from './RestockRequestModal'

const BADGE: Record<RestockRecommendation['confidence'], string> = {
  High: 'bg-green-100 text-green-700',
  Medium: 'bg-yellow-100 text-yellow-700',
  Low: 'bg-red-100 text-red-700',
}

// Re-order quantity = what we expect to sell minus what is already in stock.
const reorderQty = (r: RestockRecommendation) => Math.max(0, r.predictedDemand - r.currentStock)

export default function RestockRecommendations({ rows }: { rows: RestockRecommendation[] }) {
  const [requested, setRequested] = useState<number[]>(requestedItemIds)
  const [active, setActive] = useState<RestockItem | null>(null)
  const totalUnits = rows.reduce((sum, r) => sum + reorderQty(r), 0)

  function openRequest(r: RestockRecommendation) {
    setActive({ id: r.id, name: r.name, subtitle: `Category: ${r.category}`, stock: r.currentStock, suggestedQty: reorderQty(r) })
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-3 pt-4">
        <div>
          <h2 className="text-base font-extrabold text-navy">Restock Recommendations</h2>
          <p className="text-[10px] font-medium text-gray-500">Combined demand across both selected seasons</p>
        </div>
        <p className="text-[10px] font-bold text-navy">
          {rows.length} {rows.length === 1 ? 'item' : 'items'} · {totalUnits.toLocaleString('en-PH')} units to re-order
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-center text-[10px]">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-4 py-2 text-left font-bold">Item Name</th>
              <th className="px-2 py-2 font-bold">Category</th>
              <th className="px-2 py-2 font-bold">Current Stock</th>
              <th className="px-2 py-2 font-bold">Predicted Demand</th>
              <th className="px-2 py-2 font-bold">Recommended Re-Order QTY</th>
              <th className="px-2 py-2 font-bold">Confidence Badge</th>
              <th className="px-2 py-2 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-gray-100 font-semibold text-gray-800">
                <td className="px-4 py-3.5 text-left font-extrabold">{r.name}</td>
                <td className="px-2 py-3.5 text-gray-500">{r.category}</td>
                <td className="px-2 py-3.5">{r.currentStock}</td>
                <td className="px-2 py-3.5">{r.predictedDemand}</td>
                <td className="px-2 py-3.5 text-xs font-extrabold text-navy">{reorderQty(r)}</td>
                <td className="px-2 py-3.5">
                  <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${BADGE[r.confidence]}`}>
                    {r.confidence} · {r.confidencePct}%
                  </span>
                </td>
                <td className="px-2 py-2.5">
                  <button
                    type="button"
                    disabled={requested.includes(r.id) || reorderQty(r) === 0}
                    onClick={() => openRequest(r)}
                    className={`rounded-md px-3.5 py-2 text-[10px] font-bold transition ${requested.includes(r.id) ? 'cursor-not-allowed bg-gray-200 text-gray-500' : 'bg-navy text-white hover:bg-brand disabled:opacity-60'}`}
                  >
                    {requested.includes(r.id) ? 'Stock Requested' : 'Request Stock'}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-2 py-8 font-semibold text-gray-500">
                  No items for this category.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5 text-[9px] font-medium text-gray-500">
        <span>Re-order QTY = predicted demand - current stock</span>
        <span>Quantities shown in units / packs</span>
      </div>
      {active && <RestockRequestModal item={active} onClose={() => setActive(null)} onSubmitted={(id) => setRequested((r) => [...r, id])} />}
    </section>
  )
}