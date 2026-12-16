import { useEffect, useState } from 'react'
import { getProducts } from '../api/products'
import { useFavorites } from '../context/favorites'
import NotificationBell from '../components/NotificationBell'
import ItemCard from '../components/ItemCard'
import TabPills from '../components/TabPills'
import { variantStatus } from '../lib/stock'
import type { Product, ProductCategory } from '../types'

const TABS: { id: ProductCategory; label: string }[] = [
  { id: 'panika', label: 'Panika' },
  { id: 'hatchery', label: 'Hatchery' },
  { id: 'hostel', label: 'Facilities' },
]

export default function Favorites() {
  const { items, toggle } = useFavorites()
  const [tab, setTab] = useState<ProductCategory>('panika')
  const [products, setProducts] = useState<Product[] | null>(null)

  useEffect(() => {
    let cancelled = false
    getProducts('panika').then((p) => !cancelled && setProducts(p))
    return () => {
      cancelled = true
    }
  }, [])

  // Match each saved item to its product; skip ones that no longer exist.
  const saved = items.flatMap((item) => {
    const product = products?.find((p) => p.id === item.productId)
    const color = product?.colors.find((c) => c.name === item.color)
    const sizeIdx = product ? product.sizes.indexOf(item.size) : -1
    if (!product || !color || sizeIdx < 0) return []
    return [{ item, product, units: color.stock[sizeIdx] ?? 0 }]
  })

  return (
    <div className="px-4 pt-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy">Saved Items</h1>
          <p className="text-xs font-semibold text-gray-500">Your campus favourites, in one place</p>
        </div>
        <NotificationBell />
      </header>

      <div className="mt-4">
        <TabPills tabs={TABS} active={tab} onChange={setTab} />
      </div>

      {tab !== 'panika' ? (
        <p className="mt-10 rounded-3xl bg-white/90 p-6 text-center text-sm font-semibold text-gray-500 shadow">
          Only Panika Hub merchandise can be saved.
        </p>
      ) : !products ? (
        <p className="mt-10 text-center text-sm font-semibold text-gray-500">Loading...</p>
      ) : saved.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white/90 p-6 text-center text-sm font-semibold text-gray-500 shadow">
          Nothing saved yet. Tap the heart on an item to save it here.
        </p>
      ) : (
        <>
          <p className="mt-3 text-[11px] font-semibold text-gray-500">
            {saved.length} saved {saved.length === 1 ? 'item' : 'items'}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-4">
            {saved.map(({ item, product, units }) => (
              <ItemCard
                key={`${item.productId}-${item.size}-${item.color}`}
                title={product.name}
                image={product.image}
                chips={[item.size, item.color]}
                status={variantStatus(units)}
                to={`/catalog/${product.id}?size=${encodeURIComponent(item.size)}&color=${encodeURIComponent(item.color)}`}
                onRemoveFavorite={() => toggle(item)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}