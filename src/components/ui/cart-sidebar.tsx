"use client"

import { X, Plus, Minus, ShoppingBag, Trash2, Truck, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "./button"
import { Badge } from "./badge"
import { Progress } from "./progress"
import { useCart } from "@/contexts/CartContext"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export function CartSidebar() {
  const router = useRouter()
  const { 
    items, 
    summary,
    isOpen, 
    loading,
    error,
    closeCart, 
    updateQuantity, 
    removeItem, 
    clearCart
  } = useCart()

  const [loadingItems, setLoadingItems] = useState<string[]>([])

  // Helper para manejar loading por item
  const handleItemAction = async (itemId: string, action: () => Promise<boolean>) => {
    setLoadingItems(prev => [...prev, itemId])
    try {
      await action()
    } finally {
      setLoadingItems(prev => prev.filter(id => id !== itemId))
    }
  }

  // Función para ir al checkout
  const handleCheckout = () => {
    closeCart()
    router.push("/checkout")
  }

  // Bloquear scroll del body cuando el carrito está abierto
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  const handleClearCart = async () => {
    if (window.confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
      await clearCart()
    }
  }

  if (!isOpen) return null

  const shippingProgress = summary.freeShipping 
    ? 100 
    : (summary.total / 35000) * 100

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={closeCart}
      />
      
      {/* Panel lateral */}
      <div className="absolute right-0 top-0 h-screen w-80 bg-white shadow-2xl border-l border-gray-100">
        <div className="flex h-full flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 bg-white">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-emerald-100 rounded-lg">
                {loading ? (
                  <Loader2 className="h-4 w-4 text-emerald-600 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">Mi Carrito</h2>
                <p className="text-xs text-gray-500">{summary.totalItems} productos</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              onClick={closeCart}
              className="hover:bg-gray-100 rounded-lg p-1 h-7 w-7"
            >
              <X className="h-4 w-4 text-gray-500" />
            </Button>
          </div>

          {/* Mensaje de error */}
          {error && (
            <div className="px-4 py-3 bg-red-50 border-b border-red-200">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Sección de envío */}
          {summary.totalItems > 0 && (
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-emerald-100 border-b border-emerald-200">
              <div className="flex items-center space-x-2 mb-2">
                <Truck className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-800">
                  {summary.freeShipping ? 'Envío Gratuito Incluido' : 'Envío Gratuito'}
                </span>
              </div>
              
              <Progress value={shippingProgress} className="h-1.5 mb-2" />
              
              <p className="text-xs text-emerald-700">
                {summary.freeShipping 
                  ? 'Tu pedido califica para envío gratuito en Gran Concepción'
                  : `Agrega ${formatPrice(summary.remainingForFreeShipping)} más para envío gratuito`
                }
              </p>
            </div>
          )}

          {/* Contenido del carrito */}
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  {loading ? (
                    <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
                  ) : (
                    <ShoppingBag className="h-8 w-8 text-gray-400" />
                  )}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {loading ? 'Cargando carrito...' : 'Tu carrito está vacío'}
                </h3>
                <p className="text-gray-500 text-center mb-4 text-sm leading-relaxed">
                  {loading 
                    ? 'Obteniendo tus productos...'
                    : 'Explora nuestro catálogo y descubre productos de calidad para tu empresa'
                  }
                </p>
                {!loading && (
                  <Button 
                    onClick={closeCart} 
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-4 py-2 rounded-lg font-semibold text-sm"
                  >
                    Explorar Productos
                  </Button>
                )}
              </div>
            ) : (
              <div className="p-3 space-y-3">
                {items.map((item) => {
                  const isItemLoading = loadingItems.includes(item.id)
                  return (
                    <div 
                      key={item.id} 
                      className={`bg-gray-50 rounded-lg p-3 border border-gray-200 transition-opacity ${
                        isItemLoading ? 'opacity-50' : ''
                      }`}
                    >
                      
                      {/* Header del producto */}
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1 pr-2">
                          <h4 className="font-bold text-gray-900 line-clamp-2 mb-2 leading-tight text-sm">{item.name}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500 font-mono bg-white px-2 py-1 rounded">
                              {item.sku}
                            </span>
                            <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                              {item.category.name}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          onClick={() => handleItemAction(item.id, () => removeItem(item.id))}
                          disabled={isItemLoading}
                          className="text-red-500 hover:bg-red-50 p-1 rounded h-6 w-6"
                        >
                          {isItemLoading ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </Button>
                      </div>

                      {/* Precio y controles */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {item.discount && item.discount.percentage > 0 ? (
                            <>
                              <span className="text-lg font-bold text-emerald-600">
                                {formatPrice(item.finalPrice)}
                              </span>
                              <span className="text-xs text-gray-400 line-through">
                                {formatPrice(item.basePrice)}
                              </span>
                              <Badge className="bg-red-100 text-red-700 text-xs font-bold">
                                -{item.discount.percentage}%
                              </Badge>
                            </>
                          ) : (
                            <span className="text-lg font-bold text-emerald-600">
                              {formatPrice(item.finalPrice)}
                            </span>
                          )}
                        </div>

                        {/* Controles de cantidad */}
                        <div className="flex items-center space-x-2 bg-white rounded border border-gray-200">
                          <Button
                            variant="ghost"
                            onClick={() => handleItemAction(item.id, () => updateQuantity(item.id, item.quantity - 1))}
                            disabled={item.quantity <= 1 || isItemLoading}
                            className="h-6 w-6 p-0 hover:bg-gray-100"
                          >
                            {isItemLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Minus className="h-3 w-3" />
                            )}
                          </Button>
                          <span className="text-sm font-bold px-2 min-w-[1.5rem] text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            onClick={() => handleItemAction(item.id, () => updateQuantity(item.id, item.quantity + 1))}
                            disabled={item.quantity >= item.stock || isItemLoading}
                            className="h-6 w-6 p-0 hover:bg-gray-100"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Información adicional */}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-200 text-xs">
                        <div className="text-gray-600">
                          <span>Stock: </span>
                          <span className={`font-semibold ${
                            item.stock <= 5 ? 'text-orange-600' : 'text-gray-700'
                          }`}>
                            {item.stock} {item.unit}
                          </span>
                          {item.stock <= 5 && (
                            <span className="text-orange-600 ml-1">
                              (Pocas)
                            </span>
                          )}
                        </div>
                        {item.discount && item.discount.percentage > 0 && (
                          <div className="text-emerald-600 font-semibold">
                            Ahorro: {formatPrice(item.discount.amount)}
                          </div>
                        )}
                      </div>

                      {/* Razón del descuento */}
                      {item.discount && item.discount.percentage > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <div className="bg-emerald-50 rounded p-2 border border-emerald-200">
                            <p className="text-xs text-emerald-700 font-medium">
                              {item.discount.reason}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer con resumen */}
          {items.length > 0 && (
            <div className="border-t border-gray-100 bg-white px-4 py-4 space-y-3">
              
              {/* Resumen de precios */}
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold">{formatPrice(summary.subtotal)}</span>
                </div>
                {summary.totalDiscount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-emerald-600">Descuentos:</span>
                    <span className="text-emerald-600 font-semibold">-{formatPrice(summary.totalDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Envío:</span>
                  <span className={`font-semibold ${summary.freeShipping ? 'text-emerald-600' : 'text-gray-600'}`}>
                    {summary.freeShipping ? 'Gratuito' : 'Por calcular'}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-lg p-3 border border-emerald-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-900">Total:</span>
                  <span className="text-xl font-black text-emerald-600">
                    {formatPrice(summary.total)}
                  </span>
                </div>
                {summary.totalDiscount > 0 && (
                  <p className="text-xs text-emerald-700 mt-1">
                    Has ahorrado {formatPrice(summary.totalDiscount)}
                  </p>
                )}
              </div>

              {/* Información de entrega */}
              <div className="text-center">
                <p className="text-xs text-gray-500">
                  Entrega estimada: <span className="font-semibold">{summary.estimatedDelivery}</span>
                </p>
              </div>

              {/* Botones de acción */}
              <div className="space-y-2">
                <Button 
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white py-3 font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    'Proceder al Checkout'
                  )}
                </Button>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={closeCart}
                    className="flex-1 border-2 border-gray-300 hover:bg-gray-50 font-semibold py-2 rounded-lg text-sm"
                  >
                    Seguir Comprando
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleClearCart}
                    disabled={loading}
                    className="px-3 text-red-600 hover:bg-red-50 border-2 border-red-200 hover:border-red-300 font-semibold py-2 rounded-lg disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}