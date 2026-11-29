import { createContext, useContext } from 'react'
import type { FavoriteItem } from '../types'

export interface FavoritesValue {
  items: FavoriteItem[]
  isFavorite: (item: FavoriteItem) => boolean
  toggle: (item: FavoriteItem) => void
}

export const FavoritesContext = createContext<FavoritesValue | null>(null)

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>')
  return ctx
}