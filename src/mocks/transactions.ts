import prod1 from '../assets/Prod1.png'
import prod2 from '../assets/Prod2.png'
import type { Enterprise, PosProduct } from '../types'

export const UNIT = { code: 'EESU', name: 'Economic Enterprise and Services Unit' }

// Units shown in the dropdown at the top of the transaction page.
export const UNITS = [UNIT, { code: 'FMU', name: 'Facilities Management Unit' }]

export const mockEnterprises: Enterprise[] = [
  { id: 'panika', label: 'PANIKA', name: 'Panika Hub', workflow: 'pos', payments: ['Cash', 'GCash', 'Salary Deduction'] },
  { id: 'hatchery', label: 'HATCHERY', name: 'Hatchery', workflow: 'logging', payments: ['Cash', 'GCash'] },
]

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

function sized(id: number, name: string, image: string, sizeStock: Record<string, number>): PosProduct {
  return { id, name, price: 700, image, sizes: SIZES, sizeStock, stock: Object.values(sizeStock).reduce((a, b) => a + b, 0) }
}

export const mockPosProducts: Record<string, PosProduct[]> = {
  panika: [
    sized(1, 'Sample Jacket', prod1, { XS: 1, S: 1, M: 2, L: 1, XL: 0, XXL: 0 }),
    sized(2, 'Varsity Jacket', prod2, { XS: 1, S: 1, M: 1, L: 1, XL: 1, XXL: 0 }),
    sized(3, 'Sample Jacket', prod1, { XS: 20, S: 20, M: 20, L: 20, XL: 10, XXL: 10 }),
    sized(4, 'Varsity Jacket', prod2, { XS: 20, S: 20, M: 20, L: 20, XL: 10, XXL: 10 }),
  ],
}