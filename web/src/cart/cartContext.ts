import { createContext } from 'react'
import type { Cart } from '../api/types'

export interface CartContextValue {
  cart: Cart | null
  isLoading: boolean
  setQuantity: (productId: number, quantity: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
  clear: () => void
  isDrawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
