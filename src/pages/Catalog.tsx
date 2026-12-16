import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../api/products'
import NotificationBell from '../components/NotificationBell'
import HatcheryTab from '../components/HatcheryTab'
import HostelTab from '../components/HostelTab'
import ProductCard from '../components/ProductCard'
import PromoBanner from '../components/PromoBanner'
import TabPills from '../components/TabPills'
import type { Product, ProductCategory } from '../types'

const TABS: { id: ProductCategory; label: string }[] = [
  { id: 'panika', label: 'Panika' },
  { id: 'hatchery', label: 'Hatchery' },
  { id: 'hostel', label: 'Facilities' },
]

export default function Catalog() {
  // Search results can open a tab directly: /catalog?tab=hatchery
  const requested = useSearchParams()[0].get('tab')
  const [tab, setTab] = useState<ProductCategory>(TABS.some((t) => t.id === requested) ? (requested as ProductCategory) : 'panika')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getProducts(tab).then((data) => {
      if (!cancelled) {
        setProducts(data)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [tab])

  function changeTab(next: ProductCategory) {
    setLoading(true)
    setTab(next)
  }

  return (
    <div className="px-4 pt-5">
      <header>
        <div className="flex justify-end">
          <NotificationBell />
        </div>
        <div className="mt-3 border-b border-gray-200 pb-3">
          <TabPills tabs={TABS} active={tab} onChange={changeTab} />
        </div>
      </header>

      {tab === 'panika' ? (
        <>
          <div className="mt-5">
            <PromoBanner />
          </div>

          {loading ? (
            <p className="mt-10 text-center text-sm font-semibold text-gray-500">Loading...</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      ) : tab === 'hatchery' ? (
        <HatcheryTab />
      ) : (
        <HostelTab />
      )}
    </div>
  )
}