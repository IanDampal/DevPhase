import type { TopSoldRow } from '../../types'

export default function TopSoldItems({ rows }: { rows: TopSoldRow[] }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <h2 className="px-4 pb-2 pt-4 text-base font-extrabold text-navy">Top Sold Items</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px] text-center text-[10px]">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              {['No.', 'Item', 'Item Name', 'Total Sold'].map((h) => (
                <th key={h} className="px-2 py-2 font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.rank} className="border-b border-gray-100 font-bold text-gray-800">
                <td className="px-2 py-2">{r.rank}</td>
                <td className="px-2 py-2">
                  <img src={r.image} alt="" className="mx-auto h-9 w-9 object-contain" />
                </td>
                <td className="px-2 py-2">{r.name}</td>
                <td className="px-2 py-2">{r.sold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}