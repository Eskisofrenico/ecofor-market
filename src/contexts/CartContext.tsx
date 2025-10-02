"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

// Interfaz para Product - corrige el tipo any en addItem
interface Product {
  id: string
  name: string
  sku: string
  basePrice: number
  wholesalePrice?: number
  stock: number
  unit: string
  brand?: string
  category: {
    name: string
    slug: string
  }
}

// Interfaz para ServerCartItem - corrige el tipo any en transformServerItem
interface ServerCartItem {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  discount?: number
  product?: {
    id?: string
    name?: string
    sku?: string
    mainImage?: string
    unit?: string
    brand?: string
    stock?: number
    active?: boolean
    category?: {
      name?: string
      slug?: string
    }
  }
}

interface CartItem {
  id: string
  productId: string
  name: string
  sku: string
  basePrice: number
  finalPrice: number
  quantity: number
  stock: number
  unit: string
  brand?: string
  category: {
    name: string
    slug: string
  }
  discount?: {
    percentage: number
    amount: number
    reason: string
  }
  product: {
    id: string
    name: string
    sku: string
    mainImage?: string
    unit: string
    brand?: string
    stock: number
    active: boolean
    category: {
      name: string
      slug: string
    }
  }
}

interface CartSummary {
  subtotal: number
  totalDiscount: number
  total: number
  totalItems: number
  freeShipping: boolean
  remainingForFreeShipping: number
  estimatedDelivery: string
}

interface CartContextType {
  items: CartItem[]
  summary: CartSummary
  loading: boolean
  error: string | null
  addItem: (product: Product, quantity?: number) => Promise<boolean> // Corregido: Product en lugar de any
  removeItem: (itemId: string) => Promise<boolean>
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>
  clearCart: () => Promise<boolean>
  refreshCart: () => Promise<void>
  getTotalItems: () => number
  getTotalPrice: () => number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  canUseCart: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

// Constantes del negocio
const FREE_SHIPPING_MINIMUM = 35000
const SHIPPING_AREAS = {
  'Gran Concepción': '24-48 horas',
  'Chillán': 'Jueves',
  'Los Ángeles': 'Viernes',
  'Otras zonas': '3-5 días hábiles'
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canUseCart = Boolean(session?.user?.validated)

  // API helper functions
  const apiCall = async (url: string, options: RequestInit = {}) => {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error en la solicitud')
      }

      return data
    } catch (err) {
      console.error('API Error:', err)
      throw err
    }
  }

  // Transformar datos del servidor al formato del contexto
  const transformServerItem = (serverItem: ServerCartItem): CartItem => { // Corregido: ServerCartItem en lugar de any
    const basePrice = serverItem.unitPrice
    const finalPrice = serverItem.unitPrice * (1 - (serverItem.discount || 0) / 100)
    
    return {
      id: serverItem.id,
      productId: serverItem.productId,
      name: serverItem.product?.name || 'Producto sin nombre',
      sku: serverItem.product?.sku || '',
      basePrice: basePrice,
      finalPrice: finalPrice,
      quantity: serverItem.quantity,
      stock: serverItem.product?.stock || 0,
      unit: serverItem.product?.unit || 'unidad',
      brand: serverItem.product?.brand || '',
      category: {
        name: serverItem.product?.category?.name || 'Sin categoría',
        slug: serverItem.product?.category?.slug || 'sin-categoria'
      },
      discount: serverItem.discount && serverItem.discount > 0 ? {
        percentage: serverItem.discount,
        amount: (basePrice * serverItem.quantity * serverItem.discount) / 100,
        reason: `${serverItem.discount}% descuento aplicado`
      } : undefined,
      product: {
        id: serverItem.product?.id || serverItem.productId,
        name: serverItem.product?.name || 'Producto sin nombre',
        sku: serverItem.product?.sku || '',
        mainImage: serverItem.product?.mainImage || '',
        unit: serverItem.product?.unit || 'unidad',
        brand: serverItem.product?.brand || '',
        stock: serverItem.product?.stock || 0,
        active: serverItem.product?.active !== false,
        category: {
          name: serverItem.product?.category?.name || 'Sin categoría',
          slug: serverItem.product?.category?.slug || 'sin-categoria'
        }
      }
    }
  }

  // Cargar carrito desde el servidor
  const refreshCart = async (): Promise<void> => {
    if (!canUseCart) {
      setItems([])
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await apiCall('/api/cart')
      const transformedItems = response.cart.items.map(transformServerItem)
      
      setItems(transformedItems)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el carrito')
      console.error('Error loading cart:', err)
    } finally {
      setLoading(false)
    }
  }

  // Calcular resumen del carrito
  const calculateSummary = (): CartSummary => {
    const subtotal = items.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0)
    const totalDiscount = items.reduce((sum, item) => sum + (item.discount?.amount || 0), 0)
    const total = items.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0)
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    
    const freeShipping = total >= FREE_SHIPPING_MINIMUM
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_MINIMUM - total)
    
    const estimatedDelivery = SHIPPING_AREAS['Gran Concepción'] // Por defecto
    
    return {
      subtotal,
      totalDiscount,
      total,
      totalItems,
      freeShipping,
      remainingForFreeShipping,
      estimatedDelivery
    }
  }

  const summary = calculateSummary()

  // Cargar carrito inicial cuando el usuario puede usarlo
  useEffect(() => {
    if (canUseCart) {
      refreshCart()
    } else {
      setItems([])
      setIsOpen(false)
    }
  }, [canUseCart])

  // Agregar producto al carrito
  const addItem = async (product: Product, quantity: number = 1): Promise<boolean> => { // Corregido: Product en lugar de any
    if (!canUseCart) return false
    
    try {
      setLoading(true)
      setError(null)

      await apiCall('/api/cart', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity: quantity
        })
      })

      // Recargar carrito para obtener datos actualizados
      await refreshCart()
      return true

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al agregar producto')
      console.error('Error adding item:', err)
      return false
    } finally {
      setLoading(false)
    }
  }

  // Eliminar producto del carrito
  const removeItem = async (itemId: string): Promise<boolean> => {
    if (!canUseCart) return false
    
    try {
      setLoading(true)
      setError(null)

      await apiCall(`/api/cart/${itemId}`, {
        method: 'DELETE'
      })

      // Actualizar estado local inmediatamente
      setItems(prevItems => prevItems.filter(item => item.id !== itemId))
      return true

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar producto')
      console.error('Error removing item:', err)
      
      // Recargar carrito en caso de error para mantener consistencia
      await refreshCart()
      return false
    } finally {
      setLoading(false)
    }
  }

  // Actualizar cantidad de un producto
  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    if (!canUseCart) return false
    
    if (quantity <= 0) {
      return await removeItem(itemId)
    }

    try {
      setLoading(true)
      setError(null)

      const response = await apiCall(`/api/cart/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      })

      // Actualizar item específico en el estado local
      setItems(prevItems =>
        prevItems.map(item =>
          item.id === itemId 
            ? transformServerItem(response.item)
            : item
        )
      )

      return true

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar cantidad')
      console.error('Error updating quantity:', err)
      
      // Recargar carrito en caso de error
      await refreshCart()
      return false
    } finally {
      setLoading(false)
    }
  }

  // Limpiar carrito completamente
  const clearCart = async (): Promise<boolean> => {
    if (!canUseCart) return false
    
    try {
      setLoading(true)
      setError(null)

      await apiCall('/api/cart', {
        method: 'DELETE'
      })

      setItems([])
      setIsOpen(false)
      return true

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al limpiar carrito')
      console.error('Error clearing cart:', err)
      return false
    } finally {
      setLoading(false)
    }
  }

  const getTotalItems = (): number => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = (): number => {
    return items.reduce((total, item) => total + (item.finalPrice * item.quantity), 0)
  }

  const openCart = () => {
    if (canUseCart) {
      setIsOpen(true)
    }
  }

  const closeCart = () => {
    setIsOpen(false)
    // Limpiar errores al cerrar
    setError(null)
  }

  const value: CartContextType = {
    items,
    summary,
    loading,
    error,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    getTotalItems,
    getTotalPrice,
    isOpen,
    openCart,
    closeCart,
    canUseCart
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}