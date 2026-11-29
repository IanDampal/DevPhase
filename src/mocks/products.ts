import prod1 from '../assets/Prod1.png'
import prod2 from '../assets/Prod2.png'
import prod3 from '../assets/Prod3.png'
import type { Product, ProductColor } from '../types'

const SIZES = ['S', 'M', 'L', 'XL']
const WALK_IN_NOTE = 'Available for walk-in purchase at Panika Hub counter'

interface Extra {
  sizes?: string[]
  images?: string[]
  fromPrice?: boolean
  tags?: string[]
}

function make(id: number, name: string, price: number, image: string, colors: ProductColor[], extra: Extra = {}): Product {
  const stock = colors.reduce((sum, c) => sum + c.stock.reduce((a, b) => a + b, 0), 0)
  return {
    id,
    name,
    price,
    image,
    images: extra.images ?? [image],
    category: 'panika',
    sizes: extra.sizes ?? SIZES,
    colors,
    stock,
    fromPrice: extra.fromPrice,
    tags: extra.tags ?? [],
    note: WALK_IN_NOTE,
  }
}

const UNI = ['university', 'merchandise']

// Fake data. Stock is per size per color, like your product_variants table. Replace with API data later.
export const mockProducts: Product[] = [
  make(1, 'University Jacket', 1250, prod1, [{ name: 'Midnight Black', hex: '#1f1f2e', stock: [8, 12, 10, 6] }], { tags: [...UNI, 'jacket', 'fleece'] }),
  make(
    2,
    'Varsity Jacket',
    1450,
    prod2,
    [
      { name: 'Royal / Gold', hex: '#2a2a9c', stock: [2, 4, 4, 8] },
      { name: 'Gold', hex: '#f2d600', stock: [1, 0, 2, 1] },
      { name: 'Black', hex: '#1f1f2e', stock: [0, 1, 0, 0] },
    ],
    { images: [prod2, prod2, prod2], tags: [...UNI, 'jacket', 'msu-n'] },
  ),
  make(3, 'PE Uniform Set', 850, prod3, [{ name: 'Navy / Yellow', hex: '#f2d600', stock: [10, 14, 12, 8] }], { tags: [...UNI, 'pe', 'uniform', 'physical education'] }),
  make(4, 'Campus Essentials', 250, prod2, [{ name: 'Assorted', hex: '#9ca3af', stock: [40] }], {
    sizes: ['One size'],
    fromPrice: true,
    tags: [...UNI, 'notebook', 'tumbler', 'id lace', 'accessories'],
  }),
  make(5, 'Fleece Jacket (Classic)', 700, prod1, [{ name: 'Midnight Black', hex: '#1f1f2e', stock: [0, 0, 0, 0] }], { tags: ['jacket', 'fleece'] }),
  make(6, 'Varsity Jacket (Classic)', 700, prod2, [{ name: 'Royal / Gold', hex: '#2a2a9c', stock: [3, 5, 5, 2] }], { tags: ['jacket'] }),
]