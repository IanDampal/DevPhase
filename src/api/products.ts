import { mockProducts } from '../mocks/products'
import type { Product, ProductCategory } from '../types'

// MOCK. Later: fetch(`/api/products?category=${category}`) from your Express API.
export async function getProducts(category: ProductCategory): Promise<Product[]> {
  await new Promise((r) => setTimeout(r, 300))
  return mockProducts.filter((p) => p.category === category)
}

// MOCK. Later: fetch(`/api/products/${id}`)
export async function getProduct(id: number): Promise<Product | null> {
  await new Promise((r) => setTimeout(r, 200))
  return mockProducts.find((p) => p.id === id) ?? null
}