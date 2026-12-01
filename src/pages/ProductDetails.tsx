import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import { HeartIcon as HeartOutline } from '@heroicons/react/24/outline'
import { getProduct } from '../api/products'
import { useFavorites } from '../context/favorites'
import { useGuestPrompt } from '../context/guestPrompt'
import ImageCarousel from '../components/ImageCarousel'
import type { Product } from '../types'

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const LOW_STOCK = 5

function firstInStock(stock: number[]) {
  return stock.findIndex((n) => n > 0)
}

export default function ProductDetails() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { isFavorite, toggle } = useFavorites()
  const { requireAccount } = useGuestPrompt()
  const wantedSize = params.get('size')
  const wantedColor = params.get('color')

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [sizeIdx, setSizeIdx] = useState(0)
  const [colorIdx, setColorIdx] = useState(0)

  useEffect(() => {
    let cancelled = false
    getProduct(Number(id)).then((p) => {
      if (cancelled) return
      setProduct(p)
      setLoading(false)
      if (p) {
        // Start on the first color/size that is actually in stock.
        const fromUrlColor = p.colors.findIndex((col) => col.name === wantedColor)
        const fromUrlSize = p.sizes.indexOf(wantedSize ?? '')
        if (fromUrlColor >= 0 && fromUrlSize >= 0) {
          // Opened from Saved Items: show the exact size and color that was saved.
          setColorIdx(fromUrlColor)
          setSizeIdx(fromUrlSize)
        } else {
          const c = Math.max(0, p.colors.findIndex((col) => col.stock.some((n) => n > 0)))
          setColorIdx(c)
          setSizeIdx(Math.max(0, firstInStock(p.colors[c].stock)))
        }
      }
    })
    return () => {
      cancelled = true
    }
  }, [id, wantedSize, wantedColor])

  if (loading) return <p className="pt-24 text-center text-sm font-semibold text-gray-500">Loading...</p>

  if (!product) {
    return (
      <div className="px-4 pt-24 text-center">
        <p className="text-lg font-extrabold text-navy">Item not found</p>
        <Link to="/catalog" className="mt-3 inline-block text-sm font-bold text-brand underline">
          Back to catalog
        </Link>
      </div>
    )
  }

  const color = product.colors[colorIdx]
  const left = color.stock[sizeIdx] ?? 0
  const variant = { productId: product.id, size: product.sizes[sizeIdx], color: color.name }
  const fav = isFavorite(variant)

  function pickColor(i: number) {
    if (!product) return
    setColorIdx(i)
    // If the chosen size has none left in this color, jump to one that does.
    if ((product.colors[i].stock[sizeIdx] ?? 0) === 0) {
      const next = firstInStock(product.colors[i].stock)
      if (next >= 0) setSizeIdx(next)
    }
  }

  let status = { text: `In Stock · ${left} left`, className: 'bg-green-100 text-green-700' }
  if (left === 0) status = { text: 'Out of stock', className: 'bg-red-100 text-red-700' }
  else if (left <= LOW_STOCK) status = { text: `Low stock · ${left} left`, className: 'bg-amber-100 text-amber-700' }

  return (
    <div className="px-4 pt-5">
      <header className="relative flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[11px] font-extrabold tracking-wide text-navy">ITEM DETAILS</h1>
        <button
          onClick={() => requireAccount(() => toggle(variant))}
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow"
        >
          {fav ? <HeartSolid className="h-5 w-5" /> : <HeartOutline className="h-5 w-5" />}
        </button>
      </header>

      <div className="mt-4">
        <ImageCarousel images={product.images} alt={product.name} />
      </div>

      <section className="mt-4 rounded-3xl bg-white p-5 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
        <h2 className="text-2xl font-extrabold text-navy">{product.name}</h2>
        <div className="mt-1 flex items-center justify-between">
          <p className="text-xl font-extrabold text-navy">{product.fromPrice ? 'From ' : ''}{peso.format(product.price)}</p>
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${status.className}`}>{status.text}</span>
        </div>

        <p className="mt-4 text-xs font-extrabold text-navy">Size</p>
        <div className="mt-2 flex gap-2.5" role="radiogroup" aria-label="Size">
          {product.sizes.map((size, i) => {
            const out = (color.stock[i] ?? 0) === 0
            const selected = i === sizeIdx
            return (
              <button
                key={size}
                role="radio"
                aria-checked={selected}
                disabled={out}
                onClick={() => setSizeIdx(i)}
                className={`h-9 min-w-12 rounded-full px-4 text-xs font-bold transition ${
                  selected ? 'bg-navy text-white' : 'bg-field text-navy'
                } ${out ? 'cursor-not-allowed line-through opacity-40' : ''}`}
              >
                {size}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <p className="text-xs font-extrabold text-navy">Color</p>
          <div className="flex gap-2.5" role="radiogroup" aria-label="Color">
            {product.colors.map((c, i) => (
              <button
                key={c.name}
                role="radio"
                aria-checked={i === colorIdx}
                aria-label={c.name}
                onClick={() => pickColor(i)}
                style={{ backgroundColor: c.hex }}
                className={`h-6 w-6 rounded-full ring-offset-2 ${i === colorIdx ? 'ring-2 ring-navy' : ''}`}
              />
            ))}
          </div>
          <p className="text-[11px] font-semibold text-gray-500">{color.name}</p>
        </div>

        {product.note && (
          <p className="mt-4 rounded-xl bg-field/70 px-3 py-3 text-[11px] font-semibold text-gray-600">{product.note}</p>
        )}

        <button
          onClick={() => requireAccount(() => toggle(variant))}
          className="mt-4 w-full rounded-full bg-navy py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-brand"
        >
          {fav ? 'Saved to Favorites ♥' : 'Add to Favorites ♡'}
        </button>
      </section>
    </div>
  )
}