import { useState } from 'react'
import type { LowStockRow, RestockItem } from '../../types'
import { requestedItemIds } from '../../api/staffDashboard'
import RestockRequestModal from './RestockRequestModal'

export default function LowStockAlerts({ rows }: { rows: LowStockRow[] }) {
  const [requested, setRequested] = useState<number[]>(requestedItemIds)
  const [active, setActive] = useState<RestockItem | null>(null)

  function openRequest(r: LowStockRow) {
    setActive({
      id: r.id,
      name: r.name,
      subtitle: `Size: ${r.size}${r.color === 'N/A' ? '' : ` · ${r.color}`}`,
      stock: r.stock,
      suggestedQty: r.reorderQty,
      image: r.image,
    })
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <h2 className="px-4 pb-2 pt-4 text-base font-extrabold text-navy">Low Stock Alerts</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] text-center text-[10px]">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              {['Item Name', 'Size', 'Color', 'Stock', 'Re-Order QTY', 'Action'].map((h) => (
                <th key={h} className="px-2 py-2 font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white bg-red-50 font-bold text-gray-800">
                <td className="px-2 py-3">{r.name}</td>
                <td className="px-2 py-3">{r.size}</td>
                <td className="px-2 py-3">{r.color}</td>
                <td className="px-2 py-3 text-red-600">{r.stock}</td>
                <td className="px-2 py-3">{r.reorderQty}</td>
                <td className="px-2 py-2">
                  <button
                    type="button"
                    disabled={requested.includes(r.id)}
                    onClick={() => openRequest(r)}
                    className={`rounded px-2.5 py-1.5 text-[9px] font-bold transition ${requested.includes(r.id) ? 'cursor-not-allowed bg-gray-200 text-gray-500' : 'bg-navy text-white hover:bg-brand'}`}
                  >
                    {requested.includes(r.id) ? 'Stock Requested' : 'Request Stock'}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-2 py-6 font-semibold text-gray-500">
                  Nothing is running low right now.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {active && <RestockRequestModal item={active} onClose={() => setActive(null)} onSubmitted={(id) => setRequested((r) => [...r, id])} />}
    </section>
  )
}