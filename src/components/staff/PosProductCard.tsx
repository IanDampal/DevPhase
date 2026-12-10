import { useState } from 'react'
import { peso } from '../../lib/format'
import type { PosProduct } from '../../types'

interface PosProductCardProps {
  product: PosProduct
  onAdd: (product: PosProduct, size?: string) => void
}

const LOW = 5 // this many or fewer left shows in red

// One product in the transaction list: pick a size, then "+ Add".
export default function PosProductCard({ product, onAdd }: PosProductCardProps) {
  // start on M when the product has it, like the design, otherwise the first size that is in stock
  const [size, setSize] = useState<string | undefined>(() => {
    if (!product.sizes) return undefined
    if (product.sizes.includes('M')) return 'M'
    return product.sizes.find((s) => (product.sizeStock?.[s] ?? 0) > 0) ?? product.sizes[0]
  })
  const left = size && product.sizeStock ? (product.sizeStock[size] ?? 0) : product.stock

  return (
    <article className="rounded-2xl bg-white p-2.5 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="relative flex aspect-[16/10] items-center justify-center rounded-xl bg-[#f4f5fb] p-3">
        <span className="absolute left-2 top-2 rounded-md bg-navy px-2 py-0.5 text-[9px] font-bold text-white">{peso(product.price)}</span>
        <img src={product.image} alt="" className="max-h-full max-w-full object-contain" />
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <h3 className="truncate text-xs font-extrabold text-gray-900">{product.name}</h3>
        <span className={`shrink-0 text-[10px] font-bold ${product.stock <= LOW ? 'text-red-600' : 'text-green-600'}`}>{product.stock} Stock</span>
      </div>

      {product.sizes && (
        <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Size">
          {product.sizes.map((s) => {
            const out = (product.sizeStock?.[s] ?? 0) <= 0
            return (
              <button
                key={s}
                type="button"
                disabled={out}
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={`h-5 min-w-7 flex-1 rounded-md border text-[8px] font-bold transition ${
                  size === s ? 'border-gold bg-gold text-navy' : out ? 'border-gray-100 bg-gray-50 text-gray-300 line-through' : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {s}
              </button>
            )
          })}
        </div>
      )}

      <button
        type="button"
        disabled={left <= 0}
        onClick={() => onAdd(product, size)}
        className="mt-2.5 w-full rounded-lg border border-gray-200 bg-[#f4f5fb] py-1.5 text-[10px] font-bold text-gray-800 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {left <= 0 ? 'Out of stock' : '+ Add'}
      </button>
    </article>
  )
}