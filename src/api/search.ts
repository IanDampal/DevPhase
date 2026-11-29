import { mockHarvestFeed } from '../mocks/harvests'
import { mockSpaces } from '../mocks/hostel'
import { mockProducts } from '../mocks/products'
import { peso, pesoWhole } from '../lib/format'
import { productStatus } from '../lib/stock'
import type { ProductCategory, SearchResult } from '../types'

function matches(words: string[], haystack: string) {
  const text = haystack.toLowerCase()
  return words.every((w) => text.includes(w))
}

// MOCK. Later: fetch(`/api/search?q=${query}&category=${category}`) from your Express API.
export async function search(query: string, category: ProductCategory | 'all'): Promise<SearchResult[]> {
  await new Promise((r) => setTimeout(r, 150))
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const results: SearchResult[] = []

  if (category === 'all' || category === 'panika') {
    for (const p of mockProducts) {
      if (!matches(words, [p.name, ...p.tags, ...p.colors.map((c) => c.name)].join(' '))) continue
      results.push({
        key: `product-${p.id}`,
        category: 'panika',
        title: p.name,
        priceText: `${p.fromPrice ? 'From ' : ''}${peso(p.price)}`,
        status: productStatus(p.stock),
        image: p.image,
        to: `/catalog/${p.id}`,
      })
    }
  }

  if (category === 'all' || category === 'hatchery') {
    for (const h of mockHarvestFeed.harvests) {
      if (!matches(words, [h.name, h.batchCode, h.note ?? '', 'hatchery harvest fish'].join(' '))) continue
      const status =
        h.status === 'available'
          ? { label: 'Available', tone: 'green' as const }
          : h.status === 'limited'
            ? { label: 'Limited', tone: 'amber' as const }
            : { label: 'Coming soon', tone: 'gray' as const }
      results.push({
        key: `harvest-${h.id}`,
        category: 'hatchery',
        title: h.name,
        priceText: h.price === null ? 'Price to be announced' : `${h.price % 1 ? peso(h.price) : pesoWhole(h.price)} / ${h.unit}`,
        status,
        to: '/catalog?tab=hatchery',
      })
    }
  }

  if (category === 'all' || category === 'hostel') {
    for (const s of mockSpaces) {
      if (!matches(words, [s.name, s.detail, s.capacity, 'hostel accommodation room'].join(' '))) continue
      results.push({
        key: `space-${s.id}`,
        category: 'hostel',
        title: s.name,
        priceText: `${pesoWhole(s.price)} / ${s.unit}`,
        status: { label: 'See calendar', tone: 'gray' },
        to: '/catalog?tab=hostel',
      })
    }
  }

  return results
}