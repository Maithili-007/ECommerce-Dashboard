import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import type { CartItem, Product } from '../types'
import {
  readLocalStorage,
  removeLocalStorage,
  writeLocalStorage,
} from '../utils/storage'
import { useAuth } from './AuthContext'

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  totalAmount: number
  addToCart: (product: Product) => void
  increaseQuantity: (productId: number) => void
  decreaseQuantity: (productId: number) => void
  removeItem: (productId: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function getCartStorageKey(userId: string) {
  return `cart_${userId}`
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    if (!user) {
      setItems([])
      return
    }
    const nextItems = readLocalStorage<CartItem[]>(getCartStorageKey(user.id), [])
    setItems(nextItems)
  }, [user])

  useEffect(() => {
    if (!user) {
      return
    }
    const key = getCartStorageKey(user.id)
    if (items.length === 0) {
      removeLocalStorage(key)
      return
    }
    writeLocalStorage(key, items)
  }, [user, items])

  const addToCart = useCallback((product: Product) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id,
      )

      if (existingItem) {
        toast.success('Item quantity updated')
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      toast.success('Item added to cart')
      return [...currentItems, { product, quantity: 1 }]
    })
  }, [])

  const increaseQuantity = useCallback((productId: number) => {
    setItems((currentItems) => {
      const nextItems = currentItems.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
      toast.success('Quantity updated')
      return nextItems
    })
  }, [])

  const decreaseQuantity = useCallback((productId: number) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === productId)
      if (!existingItem) {
        return currentItems
      }

      if (existingItem.quantity <= 1) {
        toast.success('Item removed from cart')
        return currentItems.filter((item) => item.product.id !== productId)
      }

      const nextItems = currentItems.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      )
      toast.success('Quantity updated')
      return nextItems
    })
  }, [])

  const removeItem = useCallback((productId: number) => {
    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => item.product.id !== productId)
      toast.success('Item removed from cart')
      return nextItems
    })
  }, [])

  const clearCart = useCallback(() => {
    if (!user) {
      return
    }
    setItems([])
    removeLocalStorage(getCartStorageKey(user.id))
  }, [user])

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  )

  const totalAmount = useMemo(
    () => items.reduce((total, item) => total + item.product.price * item.quantity, 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      itemCount,
      totalAmount,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      itemCount,
      totalAmount,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
