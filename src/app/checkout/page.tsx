'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ArrowLeft, MapPin, Truck, Package, CreditCard, AlertCircle, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/contexts/CartContext'
import AnimatedOrderButton from '@/components/ui/animated-order-button'

interface CheckoutFormData {
  type: 'COMPRA' | 'COTIZACION'
  shippingAddress: string
  shippingCity: string
  shippingMethod: 'RETIRO_TIENDA' | 'DESPACHO_GRATIS'
  customerNotes: string
}

export default function CheckoutPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { items, summary, clearCart } = useCart()
  
  const [formData, setFormData] = useState<CheckoutFormData>({
    type: 'COMPRA',
    shippingAddress: '',
    shippingCity: 'Gran Concepción',
    shippingMethod: 'RETIRO_TIENDA',
    customerNotes: ''
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (items.length === 0) {
      router.push('/catalogo')
    }
  }, [items, router])

  useEffect(() => {
    if (!session) {
      router.push('/auth/login')
    } else if (!session.user.validated) {
      router.push('/dashboard')
    }
  }, [session, router])

  const calculateShippingCost = () => {
    if (formData.shippingMethod === 'RETIRO_TIENDA') return 0
    if (formData.shippingMethod === 'DESPACHO_GRATIS') {
      return summary.total >= 35000 ? 0 : 5000
    }
    return 0
  }

  const shippingCost = calculateShippingCost()
  const finalTotal = summary.total + shippingCost

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.shippingAddress.trim()) {
      newErrors.shippingAddress = 'La dirección es obligatoria'
    }
    
    if (formData.shippingMethod === 'DESPACHO_GRATIS' && !formData.shippingCity.trim()) {
      newErrors.shippingCity = 'La ciudad es obligatoria para despacho'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitOrder = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const orderData = {
        type: formData.type,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.finalPrice,
          discount: 0
        })),
        shippingAddress: formData.shippingAddress,
        shippingMethod: formData.shippingMethod,
        shippingCity: formData.shippingCity,
        customerNotes: formData.customerNotes
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al crear el pedido')
      }

      const result = await response.json()
      
      clearCart()
      
      router.push(`/checkout/confirmacion?orderId=${result.order.id}`)
      
    } catch (error) {
      console.error('Error al crear pedido:', error)
      setErrors({ submit: error instanceof Error ? error.message : 'Error al procesar el pedido' })
      setIsSubmitting(false)
    }
  }

  if (!session || !session.user.validated || items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Finalizar Pedido</h1>
                <p className="text-gray-600">Completa la información de tu pedido</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Formulario de Checkout */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Tipo de Pedido */}
              <Card className="shadow-lg border-t-4 border-emerald-500">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-blue-50">
                  <CardTitle className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-emerald-600" />
                    <span>Tipo de Pedido</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'COMPRA' })}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        formData.type === 'COMPRA'
                          ? 'border-emerald-500 bg-emerald-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow'
                      }`}
                    >
                      <div className="text-center">
                        <CreditCard className={`h-8 w-8 mx-auto mb-2 ${
                          formData.type === 'COMPRA' ? 'text-emerald-600' : 'text-gray-400'
                        }`} />
                        <h3 className="font-semibold text-gray-900">Compra</h3>
                        <p className="text-sm text-gray-600">Pedido de compra</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'COTIZACION' })}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        formData.type === 'COTIZACION'
                          ? 'border-emerald-500 bg-emerald-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow'
                      }`}
                    >
                      <div className="text-center">
                        <Package className={`h-8 w-8 mx-auto mb-2 ${
                          formData.type === 'COTIZACION' ? 'text-emerald-600' : 'text-gray-400'
                        }`} />
                        <h3 className="font-semibold text-gray-900">Cotización</h3>
                        <p className="text-sm text-gray-600">Solicitar presupuesto</p>
                      </div>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Método de Envío */}
              <Card className="shadow-lg border-t-4 border-blue-500">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                  <CardTitle className="flex items-center space-x-2">
                    <Truck className="h-5 w-5 text-blue-600" />
                    <span>Método de Envío</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-3">
                  {/* Retiro en Tienda */}
                  <label className={`flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    formData.shippingMethod === 'RETIRO_TIENDA'
                      ? 'border-emerald-500 bg-emerald-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow'
                  }`}>
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="RETIRO_TIENDA"
                      checked={formData.shippingMethod === 'RETIRO_TIENDA'}
                      onChange={(e) => setFormData({ ...formData, shippingMethod: e.target.value as 'RETIRO_TIENDA' | 'DESPACHO_GRATIS' })}
                      className="text-emerald-600 w-5 h-5"
                    />
                    <Store className={`h-6 w-6 ${
                      formData.shippingMethod === 'RETIRO_TIENDA' ? 'text-emerald-600' : 'text-gray-400'
                    }`} />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">Retiro en Tienda</div>
                      <div className="text-sm text-gray-600">Retira tu pedido en nuestra sucursal</div>
                      <div className="text-xs text-gray-500 mt-1">Av. Colón 3815, Talcahuano</div>
                    </div>
                    <div className="font-bold text-emerald-600">Gratis</div>
                  </label>

                  {/* Despacho */}
                  <label className={`flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    formData.shippingMethod === 'DESPACHO_GRATIS'
                      ? 'border-emerald-500 bg-emerald-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow'
                  }`}>
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="DESPACHO_GRATIS"
                      checked={formData.shippingMethod === 'DESPACHO_GRATIS'}
                      onChange={(e) => setFormData({ ...formData, shippingMethod: e.target.value as 'RETIRO_TIENDA' | 'DESPACHO_GRATIS' })}
                      className="text-emerald-600 w-5 h-5"
                    />
                    <Truck className={`h-6 w-6 ${
                      formData.shippingMethod === 'DESPACHO_GRATIS' ? 'text-emerald-600' : 'text-gray-400'
                    }`} />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">Despacho</div>
                      <div className="text-sm text-gray-600">Envío a domicilio en Gran Concepción</div>
                      <div className="text-xs text-gray-500 mt-1">Entrega en 2-3 días hábiles</div>
                    </div>
                    <div className="text-right">
                      {summary.total >= 35000 ? (
                        <div className="font-bold text-emerald-600">Gratis</div>
                      ) : (
                        <>
                          <div className="font-bold text-gray-900">$5.000</div>
                          <div className="text-xs text-gray-500 mt-1">Gratis sobre $35.000</div>
                        </>
                      )}
                    </div>
                  </label>
                </CardContent>
              </Card>

              {/* Dirección de Envío */}
              <Card className="shadow-lg border-t-4 border-purple-500">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-purple-600" />
                    <span>
                      {formData.shippingMethod === 'RETIRO_TIENDA' 
                        ? 'Datos de Contacto' 
                        : 'Dirección de Despacho'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {formData.shippingMethod === 'RETIRO_TIENDA' 
                        ? 'Dirección de Facturación' 
                        : 'Dirección Completa'} *
                    </label>
                    <input
                      type="text"
                      placeholder="Calle, número, comuna, ciudad"
                      value={formData.shippingAddress}
                      onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all ${
                        errors.shippingAddress ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.shippingAddress && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.shippingAddress}
                      </p>
                    )}
                  </div>
                  
                  {formData.shippingMethod === 'DESPACHO_GRATIS' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Ciudad *
                      </label>
                      <select
                        value={formData.shippingCity}
                        onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      >
                        <option value="Gran Concepción">Gran Concepción</option>
                        <option value="Chillán">Chillán</option>
                        <option value="Los Ángeles">Los Ángeles</option>
                        <option value="Temuco">Temuco</option>
                      </select>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Notas Adicionales */}
              <Card className="shadow-lg">
                <CardContent className="pt-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notas Adicionales (Opcional)
                  </label>
                  <textarea
                    placeholder="Instrucciones especiales, referencias de ubicación, horario preferido, etc."
                    value={formData.customerNotes}
                    onChange={(e) => setFormData({ ...formData, customerNotes: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    rows={3}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Resumen del Pedido */}
            <div className="space-y-6">
              <Card className="sticky top-4 shadow-xl border-t-4 border-emerald-500">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 pb-4">
                  <CardTitle className="flex items-center space-x-2 text-lg">
                    <Package className="h-5 w-5 text-emerald-600" />
                    <span>Resumen del Pedido</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  
                  {/* Items del Carrito */}
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-start space-x-3 pb-3 border-b border-gray-100 last:border-0">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200 flex-shrink-0">
                          <Package className="h-7 w-7 text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-gray-900 mb-1 leading-tight">{item.name}</h4>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-gray-600">
                              {item.quantity} × ${item.finalPrice.toLocaleString()}
                            </p>
                            <p className="font-bold text-gray-900">
                              ${(item.quantity * item.finalPrice).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cálculos */}
                  <div className="space-y-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Subtotal</span>
                      <span className="text-base font-semibold text-gray-900">${summary.total.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-gray-300">
                      <span className="text-sm text-gray-600">Envío</span>
                      <span className={`text-base font-semibold ${shippingCost === 0 ? 'text-emerald-600' : 'text-gray-900'}`}>
                        {shippingCost === 0 ? 'Gratis' : `$${shippingCost.toLocaleString()}`}
                      </span>
                    </div>
                    
                    {formData.shippingMethod === 'DESPACHO_GRATIS' && summary.total < 35000 && (
                      <div className="pt-2">
                        <div className="text-xs text-center text-amber-800 bg-amber-100 px-3 py-2.5 rounded-lg border border-amber-300 font-medium">
                          Agrega ${(35000 - summary.total).toLocaleString()} más para envío gratis
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Total */}
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg p-4 border-2 border-emerald-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-black text-emerald-600">${finalTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Botón */}
                  <div className="pt-2">
                    {errors.submit && (
                      <div className="mb-4 p-3 bg-red-50 border-2 border-red-200 rounded-lg flex items-start space-x-2">
                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-red-700 text-sm font-medium">{errors.submit}</p>
                      </div>
                    )}
                    
                    <div className="flex justify-center">
                      <AnimatedOrderButton
                        onComplete={handleSubmitOrder}
                        disabled={!formData.shippingAddress.trim()}
                        loading={isSubmitting}
                      />
                    </div>
                    
                    <p className="text-xs text-gray-500 text-center mt-4 leading-relaxed">
                      Al continuar, aceptas nuestros términos y condiciones
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}