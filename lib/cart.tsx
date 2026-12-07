'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { CartItem } from './types'

const MAX_QUANTITY = 99

type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  addItem: (item: Omit<CartItem, 'lineId'>) => void
  setQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const clampQuantity = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)))

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)

  const addItem = useCallback((item: Omit<CartItem, 'lineId'>) => {
    setItems((current) => {
      const signature = JSON.stringify(item.customization)
      const existing = current.find(
        (line) => line.productId === item.productId && JSON.stringify(line.customization) === signature,
      )
      if (existing) {
        return current.map((line) =>
          line.lineId === existing.lineId ? { ...line, quantity: clampQuantity(line.quantity + item.quantity) } : line,
        )
      }
      return [...current, { ...item, quantity: clampQuantity(item.quantity), lineId: crypto.randomUUID() }]
    })
  }, [])

  const setQuantity = useCallback((lineId: string, quantity: number) => {
    setItems((current) =>
      current.map((line) => (line.lineId === lineId ? { ...line, quantity: clampQuantity(quantity) } : line)),
    )
  }, [])

  const removeItem = useCallback((lineId: string) => {
    setItems((current) => current.filter((line) => line.lineId !== lineId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, line) => sum + line.quantity, 0),
      total: items.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
      isOpen,
      setOpen,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, isOpen, addItem, setQuantity, removeItem, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}

export { MAX_QUANTITY }
