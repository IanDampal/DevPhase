import { peso } from '../../lib/format'
import { stampDate, stampTime } from '../../lib/historyFormat'
import type { HistoryTransaction } from '../../types'

export const PAGE_SIZE = 8

interface HistoryTableProps {
  rows: HistoryTransaction[] // rows on this page
  total: number // how many rows match in all
  sum: number // total amount of all matching rows
  subtitle: string
  logMode: boolean // true for hatchery-only view: "log" columns, no customer column
  loading: boolean
  page: number
  pages: number
  selectedId: string
  onSelect: (id: string) => void
  onPage: (p: number) => void
}

// "Transaction log" card: the list of matching transactions, their total and the page buttons.
export default function HistoryTable({ rows, total, sum, subtitle, logMode, loading, page, pages, selectedId, onSelect, onPage }: HistoryTableProps) {
  const noun = logMode ? 'record' : 'transaction'
  const cols = logMode ? 8 : 9
  const th = 'py-2 pr-1.5 text-[9px] font-bold text-gray-400'

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Transaction log">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">Transaction log</h2>
          <p className="text-[10px] font-semibold text-brand">
            {total} {noun}
            {total === 1 ? '' : 's'} · {subtitle}
          </p>
        </div>
        <p className="text-sm font-extrabold text-gray-900">Total {peso(sum)}</p>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-[10px]">
          <thead>
            <tr className="bg-gray-50">
              <th className={`${th} pl-2`}>{logMode ? 'Log ID' : 'Receipt ID'}</th>
              <th className={th}>Date / Time</th>
              <th className={th}>Unit</th>
              <th className={th}>{logMode ? 'Harvest / Item Details' : 'Item / Details'}</th>
              {!logMode && <th className={th}>Customer</th>}
              <th className={th}>Payment Method</th>
              <th className={th}>Amount</th>
              <th className={th}>Staff</th>
              <th className={`${th} pr-1.5 text-right`}>{logMode ? 'Action' : 'Receipt'}</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={cols} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                  Loading transactions...
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={cols} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                  No transactions match your filters.
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((t) => {
                const on = t.id === selectedId
                return (
                  <tr key={t.id} onClick={() => onSelect(t.id)} className={`cursor-pointer border-t border-gray-100 text-gray-700 transition ${on ? 'bg-[#eef0fa]' : 'hover:bg-gray-50'}`}>
                    <td className="py-2.5 pl-2 pr-1.5 font-extrabold text-gray-900">{t.id}</td>
                    <td className="py-2.5 pr-1.5 font-semibold">
                      {stampDate(t.at)}
                      <br />
                      <span className="text-gray-400">{stampTime(t.at)}</span>
                    </td>
                    <td className="py-2.5 pr-1.5 font-semibold">{t.unitName}</td>
                    <td className="max-w-[8.5rem] py-2.5 pr-1.5 font-semibold">{t.details}</td>
                    {!logMode && <td className="py-2.5 pr-1.5 font-semibold">{t.customer || '--'}</td>}
                    <td className="py-2.5 pr-1.5 font-semibold">{t.payment}</td>
                    <td className="py-2.5 pr-1.5 font-extrabold text-gray-900">{peso(t.amount)}</td>
                    <td className="py-2.5 pr-1.5 font-semibold">{t.staff}</td>
                    <td className="py-2.5 pr-1.5 text-right">
                      <button
                        type="button"
                        aria-label={`View ${t.kind === 'receipt' ? 'receipt' : 'record'} ${t.id}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelect(t.id)
                        }}
                        className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[9px] font-bold transition ${on ? 'bg-navy text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-500">
        <p>{total === 0 ? `Showing 0 of 0 ${noun}s` : `Showing ${(page - 1) * PAGE_SIZE + 1}-${(page - 1) * PAGE_SIZE + rows.length} of ${total} ${noun}${total === 1 ? '' : 's'}`}</p>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-full bg-gray-100 px-3 py-1 font-bold text-gray-600 transition hover:bg-gray-200 disabled:opacity-40">
            Previous
          </button>
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-navy px-2 font-bold text-white" aria-current="page">
            {page}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="rounded-full bg-gray-100 px-3 py-1 font-bold text-gray-600 transition hover:bg-gray-200 disabled:opacity-40">
            Next
          </button>
        </div>
      </div>
    </section>
  )
}