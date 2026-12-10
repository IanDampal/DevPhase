// MOCK. Reads the same shared data as the staff Inventory page, so stock changes show up here.
import { buildProducts } from '../lib/catalog'
import { db } from '../mocks/staffDb'
import type { Product, ProductCategory } from '../types'

// Later: fetch(`/api/products?category=${category}`) from your Express API.
export async function getProducts(category: ProductCategory): Promise<Product[]> {
  await new Promise((r) => setTimeout(r, 300))
  return category === 'panika' ? buildProducts(db()) : []
}

// Later: fetch(`/api/products/${id}`)
export async function getProduct(id: number): Promise<Product | null> {
  await new Promise((r) => setTimeout(r, 200))
  return buildProducts(db()).find((p) => p.id === id) ?? null
}
