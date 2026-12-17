import { useEffect, useState } from 'react'
import { MagnifyingGlassIcon, MinusIcon, PlusIcon, PrinterIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { qrPath } from '../../lib/qr'
import type { InventoryVariant } from '../../types'

interface LabelSize {
  id: string
  label: string
  w: number // mm
  h: number // mm
  perSheet: number // labels that fit on one print sheet
  roll: boolean // true = one label per page (label printer), false = a grid on an A4 sheet
}

const LABEL_SIZES: LabelSize[] = [
  { id: '50x30', label: 'Adhesive Label Roll (50mm x 30mm)', w: 50, h: 30, perSheet: 40, roll: true },
  { id: '40x25', label: 'Adhesive Label Roll (40mm x 25mm)', w: 40, h: 25, perSheet: 60, roll: true },
  { id: 'a4', label: 'A4 Sheet (3 x 8 labels)', w: 63, h: 34, perSheet: 24, roll: false },
]
const DEFAULT_COPIES = 10
const MAX_COPIES = 500

const peso = (n: number) => `₱${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const variantLabel = (v: InventoryVariant) => [v.color, v.size ? `(${v.size})` : ''].filter(Boolean).join(' ')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function QrSvg({ sku, className }: { sku: string; className?: string }) {
  const { path, size } = qrPath(sku)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} shapeRendering="crispEdges" role="img" aria-label={`QR code for ${sku}`}>
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}

// A printable page (opened in a new tab) with one label per copy. The QR holds the SKU, so a scanner at the counter finds the product.
function labelsHtml(rows: { v: InventoryVariant; copies: number }[], size: LabelSize): string {
  const labels: string[] = []
  rows.forEach(({ v, copies }) => {
    const { path, size: s } = qrPath(v.sku)
    const one = `<div class="label"><svg viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${path}"/></svg><div class="txt"><b class="name">${esc(v.name)}</b><span class="var">${esc(variantLabel(v))}</span><b class="sku">${esc(v.sku)}</b><b class="price">${esc(peso(v.price))}</b></div></div>`
    for (let i = 0; i < copies; i++) labels.push(one)
  })
  const qr = Math.min(size.h - 4, size.w * 0.5)
  const page = size.roll ? `@page{size:${size.w}mm ${size.h}mm;margin:0}` : '@page{size:A4;margin:10mm 7mm}'
  const wrap = size.roll ? '' : '.sheet{display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:34mm;justify-content:center}'
  return `<!doctype html><html><head><meta charset="utf-8"><title>EDRMO QR labels</title><style>
${page}
*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000}
${wrap}
.label{width:${size.w}mm;height:${size.h}mm;display:flex;align-items:center;gap:1.5mm;padding:1.5mm 2mm;overflow:hidden;${size.roll ? 'page-break-after:always;' : 'page-break-inside:avoid;'}}
.label svg{width:${qr}mm;height:${qr}mm;flex:none}
.txt{display:flex;flex-direction:column;min-width:0;line-height:1.15}
.name{font-size:6.5pt}.var{font-size:6pt;color:#333}.sku{font-size:8pt;margin-top:1mm}.price{font-size:9pt}
</style></head><body><div class="sheet">${labels.join('')}</div><script>window.onload=function(){setTimeout(function(){window.print()},250)}</script></body></html>`
}

interface QrLabelsModalProps {
  variants: InventoryVariant[]
  onClose: () => void
  onPrinted: (labels: number) => void
}

// Pop up for choosing variants and how many QR labels to print for each.
export default function QrLabelsModal({ variants, onClose, onPrinted }: QrLabelsModalProps) {
  const [rows, setRows] = useState<{ id: number; copies: number }[]>(() => variants.slice(0, 2).map((v) => ({ id: v.id, copies: DEFAULT_COPIES })))
  const [selectedId, setSelectedId] = useState<number | null>(variants[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [sizeId, setSizeId] = useState(LABEL_SIZES[0].id)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const size = LABEL_SIZES.find((s) => s.id === sizeId) ?? LABEL_SIZES[0]
  const picked = rows.flatMap((r) => {
    const v = variants.find((x) => x.id === r.id)
    return v ? [{ v, copies: r.copies }] : []
  })
  const total = picked.reduce((sum, r) => sum + r.copies, 0)
  const sheets = Math.ceil(total / size.perSheet)
  const preview = picked.find((r) => r.v.id === selectedId)?.v ?? picked[0]?.v

  const q = search.trim().toLowerCase()
  const matches = q ? variants.filter((v) => !rows.some((r) => r.id === v.id) && `${v.name} ${v.color} ${v.sku} ${v.size ?? ''}`.toLowerCase().includes(q)).slice(0, 6) : []

  function setCopies(id: number, value: number) {
    const copies = Math.min(MAX_COPIES, Math.max(1, Math.round(value) || 1))
    setRows((cur) => cur.map((r) => (r.id === id ? { ...r, copies } : r)))
  }

  function add(v: InventoryVariant) {
    setRows((cur) => [...cur, { id: v.id, copies: DEFAULT_COPIES }])
    setSelectedId(v.id)
    setSearch('')
  }

  function remove(id: number) {
    setRows((cur) => cur.filter((r) => r.id !== id))
  }

  function print() {
    setError('')
    if (total === 0) return setError('Add at least one product variant to print.')
    const win = window.open('', '_blank')
    if (!win) return setError('The print page was blocked. Please allow pop-ups for this site and try again.')
    win.document.open()
    win.document.write(labelsHtml(picked, size))
    win.document.close()
    onPrinted(total)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="qr-title" className="relative flex max-h-[94dvh] w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="overflow-y-auto p-6 pb-4">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
            <XMarkIcon className="h-4 w-4" />
          </button>
          <h2 id="qr-title" className="text-lg font-extrabold text-gray-900">
            Generate QR Labels
          </h2>
          <p className="text-[11px] font-medium text-gray-500">Select variants and set label quantities for batch printing</p>

          <div className="relative mt-4">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input aria-label="Search product or SKU" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product or SKU..." className="h-10 w-full rounded-lg bg-gray-100 pl-9 pr-3 text-xs font-semibold text-gray-800 outline-none placeholder:font-medium placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
            {q && (
              <ul className="absolute left-0 right-0 top-11 z-10 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                {matches.length === 0 ? (
                  <li className="px-3 py-2 text-[11px] font-semibold text-gray-400">No matching variants left to add.</li>
                ) : (
                  matches.map((v) => (
                    <li key={v.id}>
                      <button type="button" onClick={() => add(v)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-gray-50">
                        <span>
                          <span className="block text-xs font-extrabold text-gray-900">{v.name}</span>
                          <span className="block text-[10px] font-medium text-gray-500">{variantLabel(v) || '-'}</span>
                        </span>
                        <span className="text-[10px] font-bold text-gray-600">{v.sku}</span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
            <div className="grid grid-cols-[1fr_5.5rem_8rem_1.5rem] items-center gap-2 bg-gray-50 px-3 py-2 text-[10px] font-bold text-gray-500">
              <span>Product variant</span>
              <span>SKU</span>
              <span className="text-center">Label copies</span>
              <span />
            </div>
            {picked.length === 0 ? (
              <p className="px-3 py-6 text-center text-[11px] font-semibold text-gray-400">No variants selected. Search above to add one.</p>
            ) : (
              <ul className="max-h-40 divide-y divide-gray-100 overflow-y-auto">
                {picked.map(({ v, copies }) => (
                  <li key={v.id} onClick={() => setSelectedId(v.id)} className={`grid cursor-pointer grid-cols-[1fr_5.5rem_8rem_1.5rem] items-center gap-2 px-3 py-2 ${preview?.id === v.id ? 'bg-[#f4f5fb]' : ''}`}>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-extrabold text-gray-900">{v.name}</span>
                      <span className="block truncate text-[10px] font-medium text-gray-500">{variantLabel(v) || '-'}</span>
                    </span>
                    <span className="text-[10px] font-bold text-gray-700">{v.sku}</span>
                    <span className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button type="button" aria-label={`Fewer labels for ${v.sku}`} onClick={() => setCopies(v.id, copies - 1)} className="flex h-5 w-5 items-center justify-center rounded border border-gray-300 text-navy hover:bg-gray-100">
                        <MinusIcon className="h-3 w-3" />
                      </button>
                      <input aria-label={`Label copies for ${v.sku}`} inputMode="numeric" value={copies} onChange={(e) => setCopies(v.id, Number(e.target.value.replace(/\D/g, '')))} className="h-6 w-10 rounded border border-gray-200 text-center text-[11px] font-extrabold text-gray-900 outline-none focus:ring-2 focus:ring-brand" />
                      <button type="button" aria-label={`More labels for ${v.sku}`} onClick={() => setCopies(v.id, copies + 1)} className="flex h-5 w-5 items-center justify-center rounded border border-gray-300 text-navy hover:bg-gray-100">
                        <PlusIcon className="h-3 w-3" />
                      </button>
                    </span>
                    <button type="button" aria-label={`Remove ${v.sku}`} onClick={(e) => (e.stopPropagation(), remove(v.id))} className="text-red-500 hover:text-red-700">
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 grid grid-cols-[8.5rem_1fr] gap-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-2">
              <p className="text-[10px] font-extrabold text-gray-800">Label preview</p>
              <div className="mt-1.5 flex min-h-24 flex-col items-center justify-center rounded-md bg-white p-2 text-center shadow-sm">
                {preview ? (
                  <>
                    <QrSvg sku={preview.sku} className="h-14 w-14" />
                    <span className="mt-1 text-[9px] font-extrabold text-gray-900">{preview.sku}</span>
                    <span className="text-[9px] font-bold text-gray-700">{peso(preview.price)}</span>
                  </>
                ) : (
                  <span className="text-[10px] font-medium text-gray-400">Nothing selected</span>
                )}
              </div>
            </div>
            <div>
              <label htmlFor="qr-size" className="block text-[11px] font-extrabold text-gray-800">
                Label size
              </label>
              <select id="qr-size" value={sizeId} onChange={(e) => setSizeId(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand/30">
                {LABEL_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[9px] font-medium text-gray-400">The QR code holds the SKU, so the scanner at the counter finds the product.</p>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-6 py-4">
          <p className="text-[11px] font-extrabold text-gray-800" aria-live="polite">
            Total: {total} {total === 1 ? 'label' : 'labels'} <span className="font-medium text-gray-500">({sheets} print {sheets === 1 ? 'sheet' : 'sheets'})</span>
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-6 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={print} disabled={total === 0} className="flex items-center gap-1.5 rounded-lg bg-navy px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
              <PrinterIcon className="h-3.5 w-3.5" />
              Generate &amp; Print
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}