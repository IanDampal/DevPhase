import { useState, type ReactNode } from 'react'
import type { FavoriteItem } from '../types'
import { FavoritesContext } from './favorites'

const KEY = 'sims-favorites-v2'

const same = (a: FavoriteItem, b: FavoriteItem) => a.productId === b.productId && a.size === b.size && a.color === b.color

function load(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as FavoriteItem[]) : []
  } catch {
    return []
  }
}

// Saved items live in this browser only. Later they move to the database (per customer account).
export default function FavoritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FavoriteItem[]>(load)

  function toggle(item: FavoriteItem) {
    setItems((prev) => {
      const next = prev.some((f) => same(f, item)) ? prev.filter((f) => !same(f, item)) : [...prev, item]
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* storage blocked: keep it in memory only */
      }
      return next
    })
  }

  return (
    <FavoritesContext.Provider value={{ items, isFavorite: (item) => items.some((f) => same(f, item)), toggle }}>
      {children}
    </FavoritesContext.Provider>
  )
}