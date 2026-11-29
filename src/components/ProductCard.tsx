import { Link } from 'react-router-dom'
import { ChevronDoubleRightIcon } from '@heroicons/react/24/outline'
import type { Product } from '../types'

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export default function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0

  return (
    <article className="relative flex aspect-square flex-col overflow-visible rounded-3xl bg-white shadow-[0_6px_16px_rgba(0,0,0,0.15)]">
      <span className="absolute left-0 top-0 z-10 rounded-br-2xl rounded-tl-3xl bg-navy px-3 py-1 text-[10px] font-bold text-white">
        {product.fromPrice ? 'From ' : ''}{peso.format(product.price)}
      </span>

      <img src={product.image} alt={product.name} className={`h-full w-full object-contain p-4 pb-8 ${soldOut ? 'opacity-40' : ''}`} />

      {soldOut && (
        <span className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-bold text-white">
          Out of stock
        </span>
      )}

      <Link
        to={`/catalog/${product.id}`}
        className="absolute -bottom-2 left-0 flex items-center gap-2 rounded-full rounded-bl-3xl bg-navy px-4 py-1.5 text-[10px] font-extrabold text-white shadow-md"
      >
        DETAILS
        <ChevronDoubleRightIcon className="h-3 w-3" />
      </Link>
    </article>
  )
}