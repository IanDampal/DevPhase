import prod1 from '../assets/Prod1.png'
import prod2 from '../assets/Prod2.png'
import prod3 from '../assets/Prod3.png'
import type { InventoryVariant } from '../types'

let id = 0
function v(hubId: string, name: string, color: string, sku: string, size: string | undefined, stock: number, reorderPoint: number, price: number, image: string, category: string): InventoryVariant {
  id += 1
  return { id, hubId, name, color, sku, size, stock, reorderPoint, price, image, category }
}

export const mockInventory: InventoryVariant[] = [
  v('panika', 'Varsity Jacket', 'Multicolor', 'VJ-MC-L', 'L', 2, 10, 1450, prod1, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Multicolor', 'VJ-MC-M', 'M', 1, 10, 1450, prod1, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Multicolor', 'VJ-MC-XS', 'XS', 3, 10, 1450, prod1, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Green/cream', 'VJ-GR-M', 'M', 42, 10, 1290, prod2, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Green/cream', 'VJ-GR-L', 'L', 38, 10, 1290, prod2, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Black', 'VJ-BK-M', 'M', 24, 10, 1190, prod3, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Black', 'VJ-BK-L', 'L', 0, 10, 1190, prod3, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Black', 'VJ-BK-S', 'S', 0, 10, 1190, prod3, 'Jackets'),
  v('panika', 'Varsity Jacket', 'Black', 'VJ-BK-XL', 'XL', 0, 10, 1190, prod3, 'Jackets'),
  v('panika', 'University Jacket', 'Midnight Black', 'UJ-MB-S', 'S', 8, 5, 1250, prod1, 'Jackets'),
  v('panika', 'University Jacket', 'Midnight Black', 'UJ-MB-M', 'M', 12, 5, 1250, prod1, 'Jackets'),
  v('panika', 'University Jacket', 'Midnight Black', 'UJ-MB-L', 'L', 10, 5, 1250, prod1, 'Jackets'),
  v('panika', 'University Jacket', 'Midnight Black', 'UJ-MB-XL', 'XL', 6, 5, 1250, prod1, 'Jackets'),
  v('panika', 'PE Uniform Set', 'Navy / Yellow', 'PE-NY-S', 'S', 10, 5, 850, prod3, 'Uniforms'),
  v('panika', 'PE Uniform Set', 'Navy / Yellow', 'PE-NY-M', 'M', 14, 5, 850, prod3, 'Uniforms'),
  v('panika', 'PE Uniform Set', 'Navy / Yellow', 'PE-NY-L', 'L', 12, 5, 850, prod3, 'Uniforms'),
  v('panika', 'PE Uniform Set', 'Navy / Yellow', 'PE-NY-XL', 'XL', 8, 5, 850, prod3, 'Uniforms'),
  v('panika', 'University Hoodie', 'Navy', 'UH-NV-S', 'S', 14, 6, 990, prod2, 'Jackets'),
  v('panika', 'University Hoodie', 'Navy', 'UH-NV-M', 'M', 20, 6, 990, prod2, 'Jackets'),
  v('panika', 'University Hoodie', 'Navy', 'UH-NV-L', 'L', 4, 6, 990, prod2, 'Jackets'),
  v('panika', 'University Hoodie', 'Navy', 'UH-NV-XL', 'XL', 9, 6, 990, prod2, 'Jackets'),
  v('panika', 'MSU Naawan Polo', 'White', 'PL-WH-M', 'M', 25, 8, 550, prod3, 'Uniforms'),
  v('panika', 'MSU Naawan Polo', 'White', 'PL-WH-L', 'L', 18, 8, 550, prod3, 'Uniforms'),
  v('panika', 'MSU Naawan Polo', 'White', 'PL-WH-XL', 'XL', 0, 8, 550, prod3, 'Uniforms'),
  v('panika', 'University Lanyard', 'Navy / Gold', 'LY-NG-OS', undefined, 120, 40, 120, prod1, 'Accessories'),
  v('panika', 'Tote Bag', 'Canvas', 'TB-CV-OS', undefined, 7, 10, 280, prod2, 'Accessories'),
  v('panika', 'Campus Essentials', 'Assorted', 'CE-AS-OS', undefined, 40, 15, 250, prod2, 'Accessories'),
]
