import { Link } from 'react-router-dom'
import type { Product } from '../types'

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

// Card outline exported from Figma (162 x 149). The notch at the bottom-left is where the DETAILS button sits.
const CARD_PATH =
  'M4 20C4 8.9543 12.9543 0 24 0H146C157.046 0 166 8.9543 166 20V129C166 140.046 157.046 149 146 149H128.128C121.997 149 117.737 142.9 119.847 137.144C120.59 135.119 120.564 132.891 119.775 130.883L119.032 128.991C116.901 123.567 111.668 120 105.84 120H84.5H34.5H27.3091C24.2299 120 21.2768 121.223 19.0994 123.401L18.6852 123.815C18.2304 124.27 17.8383 124.783 17.5192 125.341C13.8376 131.784 4 129.172 4 121.751V20Z'

export default function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0

  return (
    // drop-shadow follows the card shape. x = 0, y = 4
    <article className="relative aspect-[162/149] [filter:drop-shadow(0_4px_4px_rgba(0,0,0,0.25))]">
      <svg viewBox="4 0 162 149" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={CARD_PATH} fill="white" />
      </svg>

      {/* Product picture: W 113, H 110 (Figma sizes), centered in the top part of the card. */}
      <img
        src={product.image}
        alt={product.name}
        className={`absolute rounded-[5px] object-contain ${soldOut ? 'opacity-40' : ''}`}
        style={{
          left: `${((85 - 113 / 2 - 4) / 162) * 100}%`,
          top: `${(5 / 149) * 100}%`,
          width: `${(113 / 162) * 100}%`,
          height: `${(110 / 149) * 100}%`,
        }}
      />

      <span className="absolute left-0 top-0 z-10 rounded-br-2xl rounded-tl-3xl bg-navy px-3 py-1 text-[10px] font-bold text-white">
        {product.fromPrice ? 'From ' : ''}{peso.format(product.price)}
      </span>

      {soldOut && (
        <span className="absolute right-3 top-3 z-10 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-bold text-white">
          Out of stock
        </span>
      )}

      {/* Button: W 103, H 27, corner radius 20 (Figma sizes, in the same 162 x 149 coordinates as the card). */}
      <Link
        to={`/catalog/${product.id}`}
        className="absolute z-10 flex items-center justify-center gap-2 rounded-[20px] bg-navy text-xs font-extrabold tracking-wide text-white"
        style={{
          left: `${((15 - 4) / 162) * 100}%`,
          width: `${(103 / 162) * 100}%`,
          bottom: `${(0 / 149) * 100}%`,
          height: `${(27 / 149) * 100}%`,
        }}
      >
        DETAILS
        {/* three dashed arrows */}
        <svg viewBox="0 0 22 12" className="h-3.5 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.2 1.8" aria-hidden="true">
          <path d="M2 1.5 6.5 6 2 10.5" />
          <path d="M9 1.5 13.5 6 9 10.5" />
          <path d="M16 1.5 20.5 6 16 10.5" />
        </svg>
      </Link>
    </article>
  )
}