import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError, api } from '../api/client'
import type { Cart } from '../api/types'
import { CartContext } from './cartContext'

const CART_ID_KEY = 'storefront.cartId'

export function CartProvider({ children }: { children: ReactNode }) {
  const [savedCartId] = useState(() => localStorage.getItem(CART_ID_KEY))
  const [cart, setCart] = useState<Cart | null>(null)
  const [isLoading, setIsLoading] = useState(savedCartId !== null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    if (!savedCartId) {
      return
    }

    api.getCart(savedCartId)
      .then(setCart)
      .catch((error) => {
        if (error instanceof ApiError && error.status === 404) {
          localStorage.removeItem(CART_ID_KEY)
        }
      })
      .finally(() => setIsLoading(false))
  }, [savedCartId])

  const ensureCart = useCallback(async () => {
    if (cart) {
      return cart.id
    }

    const created = await api.createCart()
    localStorage.setItem(CART_ID_KEY, created.id)
    setCart(created)
    return created.id
  }, [cart])

  const setQuantity = useCallback(async (productId: number, quantity: number) => {
    const cartId = await ensureCart()
    setCart(await api.setCartItem(cartId, productId, quantity))
  }, [ensureCart])

  const removeItem = useCallback(async (productId: number) => {
    if (!cart) {
      return
    }

    setCart(await api.removeCartItem(cart.id, productId))
  }, [cart])

  const clear = useCallback(() => {
    localStorage.removeItem(CART_ID_KEY)
    setCart(null)
  }, [])

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const value = useMemo(
    () => ({ cart, isLoading, setQuantity, removeItem, clear, isDrawerOpen, openDrawer, closeDrawer }),
    [cart, isLoading, setQuantity, removeItem, clear, isDrawerOpen, openDrawer, closeDrawer],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
