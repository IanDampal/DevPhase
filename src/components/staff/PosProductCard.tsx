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
    <article className="relative rounded-xl bg-white p-3 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <span className="absolute left-0 top-0 rounded-br-xl rounded-tl-xl bg-navy px-2.5 py-1 text-[9px] font-bold text-white">{peso(product.price)}</span>

      <div className="flex h-28 items-center justify-center pt-3">
        <img src={product.image} alt="" className="h-full object-contain" />
      </div>

      <div className="mt-1 flex items-baseline justify-between gap-2">
        <h3 className="truncate text-xs font-extrabold text-gray-900">{product.name}</h3>
        <span className={`shrink-0 text-[9px] font-bold ${product.stock <= LOW ? 'text-red-600' : 'text-green-600'}`}>{product.stock} Stock</span>
      </div>

      {product.sizes && (
        <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Size">
          {product.sizes.map((s) => {
            const out = (product.sizeStock?.[s] ?? 0) <= 0
            return (
              <button
                key={s}
                type="button"
                disabled={out}
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={`h-5 min-w-7 flex-1 rounded text-[8px] font-bold transition ${
                  size === s ? 'bg-gold text-navy' : out ? 'bg-gray-100 text-gray-300 line-through' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
        className="mt-2 w-full rounded-md border border-gray-300 py-1.5 text-[10px] font-bold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {left <= 0 ? 'Out of stock' : '+ Add'}
      </button>
    </article>
  )
}