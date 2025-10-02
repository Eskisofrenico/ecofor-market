'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, Package, Truck, Clock, ArrowLeft, MapPin, FileText, Phone, Mail, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface OrderItem {
  id: string
  productName: string
  productSku: string
  quantity: number
  unitPrice: number
  subtotal: number
  product: {
    name: string
    mainImage?: string
  }
}

interface OrderDetails {
  id: string
  orderNumber: string
  status: string
  type: string
  total: number
  createdAt: string
  shippingMethod: string
  estimatedDate?: string
  items: OrderItem[]
}

// Componente interno que usa useSearchParams
function OrderConfirmationContent() {
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'success' | 'error'>('idle')
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const orderId = searchParams.get('orderId')

  useEffect(() => {
    if (!orderId) {
      setError('No se encontró el ID del pedido')
      setLoading(false)
      return
    }
    fetchOrderDetails()
  }, [orderId])

  const fetchOrderDetails = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`)
      if (!response.ok) {
        throw new Error('Error al cargar los detalles del pedido')
      }
      const data = await response.json()
      setOrder(data.order)
    } catch (err) {
      setError('Error al cargar los detalles del pedido')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      'RECIBIDO': 'bg-blue-500 text-white',
      'VALIDANDO': 'bg-yellow-500 text-white', 
      'APROBADO': 'bg-green-500 text-white',
      'PREPARANDO': 'bg-orange-500 text-white',
      'EN_RUTA': 'bg-purple-500 text-white',
      'ENTREGADO': 'bg-emerald-500 text-white'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-500 text-white'
  }

  const getStatusText = (status: string) => {
    const texts = {
      'RECIBIDO': 'Pedido Recibido',
      'VALIDANDO': 'Validando Pedido',
      'APROBADO': 'Pedido Aprobado', 
      'PREPARANDO': 'Preparando Pedido',
      'EN_RUTA': 'En Camino',
      'ENTREGADO': 'Entregado'
    }
    return texts[status as keyof typeof texts] || status
  }

  const getShippingMethodText = (method: string) => {
    const methods = {
      'RETIRO_TIENDA': 'Retiro en tienda',
      'DESPACHO_GRATIS': 'Despacho gratuito', 
      'RUTA_PROGRAMADA': 'Ruta programada',
      'COURIER': 'Envío por courier'
    }
    return methods[method as keyof typeof methods] || method
  }

  const calculateTotals = () => {
    if (!order) return { subtotal: 0, shipping: 0, total: 0 }
    
    const subtotal = order.items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0)
    let shipping = 0
    
    if (order.shippingMethod === 'DESPACHO_GRATIS' && subtotal < 35000) {
      shipping = 5000
    } else if (order.shippingMethod === 'COURIER') {
      shipping = 8000
    }
    
    return {
      subtotal,
      shipping,
      total: subtotal + shipping
    }
  }

  const downloadComprobante = async () => {
    if (!order) return
    
    setDownloadState('downloading')
    
    try {
      const response = await fetch(`/api/orders/${order.id}/download-pdf`)
      
      if (!response.ok) {
        throw new Error('Error al generar el PDF')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `comprobante-${order.orderNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      setDownloadState('success')
      setTimeout(() => setDownloadState('idle'), 3000)
      
    } catch (error) {
      console.error('Error al descargar comprobante:', error)
      setDownloadState('error')
      setTimeout(() => setDownloadState('idle'), 4000)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Cargando detalles del pedido...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-xl">
          <CardContent className="text-center p-8">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="h-10 w-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Error</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button 
              onClick={() => router.push('/dashboard')}
              className="bg-emerald-600 hover:bg-emerald-700 px-8 py-3"
            >
              Volver al Inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const totals = calculateTotals()

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-16">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header de Confirmación */}
        <div className="text-center mb-16">
          <div className="w-28 h-28 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl mx-auto mb-8">
            <Check className="h-14 w-14 text-white" />
          </div>
          <h1 className="text-5xl font-black text-gray-900 mb-6">
            Pedido Confirmado
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Tu pedido ha sido recibido exitosamente y está siendo procesado
          </p>
        </div>

        {/* Card Principal */}
        <Card className="border-0 shadow-2xl bg-white mb-12">
          
          {/* Header del Pedido */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-8 text-white rounded-t-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">Pedido #{order.orderNumber}</h2>
                <p className="text-emerald-100">
                  {new Date(order.createdAt).toLocaleDateString('es-CL', {
                    day: '2-digit',
                    month: 'long', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <Badge className={`${getStatusColor(order.status)} text-sm px-4 py-2`}>
                {getStatusText(order.status)}
              </Badge>
            </div>
          </div>

          <CardContent className="p-8">
            
            {/* Información del Pedido */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center mb-3">
                  <FileText className="h-5 w-5 text-gray-600 mr-2" />
                  <span className="font-semibold text-gray-800">Tipo</span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                  {order.type === 'COMPRA' ? 'Compra' : 'Cotización'}
                </p>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center mb-3">
                  <Truck className="h-5 w-5 text-gray-600 mr-2" />
                  <span className="font-semibold text-gray-800">Envío</span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                  {getShippingMethodText(order.shippingMethod)}
                </p>
              </div>

              {order.estimatedDate && (
                <div className="bg-blue-50 p-6 rounded-xl">
                  <div className="flex items-center mb-3">
                    <Clock className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="font-semibold text-blue-800">Fecha Estimada</span>
                  </div>
                  <p className="text-lg font-bold text-blue-900">
                    {new Date(order.estimatedDate).toLocaleDateString('es-CL')}
                  </p>
                </div>
              )}
            </div>

            {/* Información de Entrega */}
            <div className="bg-blue-50 p-6 rounded-xl mb-12 border border-blue-200">
              <div className="flex items-start">
                <MapPin className="h-6 w-6 text-blue-600 mr-4 mt-1" />
                <div>
                  <h3 className="font-bold text-blue-900 text-lg mb-2">Información de Entrega</h3>
                  <p className="text-blue-800">
                    {order.shippingMethod === 'RETIRO_TIENDA' 
                      ? 'Tu pedido estará listo para retiro en nuestra tienda. Te notificaremos cuando esté disponible.'
                      : 'Recibirás notificaciones por correo y SMS con el seguimiento de tu envío.'
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Productos */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                <Package className="h-6 w-6 text-emerald-600 mr-3" />
                Productos Pedidos
                <Badge variant="secondary" className="ml-3">
                  {order.items.length} {order.items.length === 1 ? 'producto' : 'productos'}
                </Badge>
              </h3>
              
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center p-6 bg-gray-50 rounded-xl">
                    <div className="w-20 h-20 bg-white rounded-lg flex items-center justify-center shadow-sm mr-6">
                      {item.product.mainImage ? (
                        <img 
                          src={item.product.mainImage} 
                          alt={item.productName}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <Package className="h-10 w-10 text-gray-400" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-lg mb-2">{item.productName}</h4>
                      <p className="text-sm text-gray-600 font-mono bg-white px-3 py-1 rounded border inline-block">
                        {item.productSku}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-8 text-right">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Cantidad</p>
                        <p className="font-bold text-xl text-gray-900">{item.quantity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Precio Unit.</p>
                        <p className="font-semibold text-gray-900">${item.unitPrice.toLocaleString()}</p>
                      </div>
                      <div className="min-w-[120px]">
                        <p className="text-sm text-gray-500 mb-1">Subtotal</p>
                        <p className="font-black text-2xl text-emerald-600">${item.subtotal.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resumen de Totales */}
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-8 rounded-xl border-2 border-emerald-200 mb-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg text-emerald-800">Subtotal productos:</span>
                  <span className="text-lg font-semibold text-emerald-900">${totals.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg text-emerald-800">Envío:</span>
                  <span className="text-lg font-semibold text-emerald-900">
                    {totals.shipping === 0 ? 'Gratis' : `$${totals.shipping.toLocaleString()}`}
                  </span>
                </div>
                <div className="border-t border-emerald-300 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-emerald-900">Total Final:</span>
                    <span className="text-3xl font-black text-emerald-600">${totals.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Condiciones */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-center text-sm">
              <p className="text-amber-800">
                <strong>Condiciones de Pago:</strong> {' '}
                {order.type === 'COMPRA' 
                  ? 'El pago se realizará contra entrega según condiciones comerciales.'
                  : 'Esta cotización es válida por 30 días.'
                }
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Botones */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al Inicio</span>
          </Button>
          
          <Button
            onClick={() => router.push('/mis-pedidos')}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Ver Mis Pedidos
          </Button>
          
          {/* Botón de Descarga con Estados Visuales */}
          <Button
            onClick={downloadComprobante}
            disabled={downloadState === 'downloading'}
            variant="outline"
            className={`flex items-center space-x-2 transition-all duration-200 ${
              downloadState === 'success' 
                ? 'border-green-500 text-green-700 bg-green-50' 
                : downloadState === 'error'
                ? 'border-red-500 text-red-700 bg-red-50'
                : 'border-blue-300 text-blue-700 hover:bg-blue-50'
            }`}
          >
            {downloadState === 'downloading' && (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent" />
                <span>Generando PDF...</span>
              </>
            )}
            {downloadState === 'success' && (
              <>
                <Check className="h-4 w-4 text-green-600" />
                <span>PDF Descargado</span>
              </>
            )}
            {downloadState === 'error' && (
              <>
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span>Error - Reintentar</span>
              </>
            )}
            {downloadState === 'idle' && (
              <>
                <FileText className="h-4 w-4" />
                <span>Descargar Comprobante</span>
              </>
            )}
          </Button>
          
          <Button
            onClick={() => router.push('/catalogo')}
            variant="outline"
          >
            Seguir Comprando
          </Button>
        </div>

        {/* Mensaje de Estado de Descarga */}
        {downloadState === 'success' && (
          <div className="text-center mb-4">
            <p className="text-xs text-green-600 animate-fade-in">
              Comprobante PDF descargado exitosamente. Revisa tu carpeta de descargas.
            </p>
          </div>
        )}

        {downloadState === 'error' && (
          <div className="text-center mb-4">
            <p className="text-xs text-red-600 animate-fade-in">
              Error al generar PDF. Haz clic en "Reintentar" para intentar nuevamente.
            </p>
          </div>
        )}

        {/* Footer */}
        <Card>
          <CardContent className="p-6 text-center">
            <h3 className="font-bold mb-3">¿Necesitas Ayuda?</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center text-gray-600">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-emerald-600" />
                <span>+56 9 1234 5678</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-emerald-600" />
                <span>soporte@ecofor.cl</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Componente de loading para Suspense
function OrderConfirmationLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600 mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Cargando confirmación de pedido...</p>
      </div>
    </div>
  )
}

// Export default con Suspense
export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<OrderConfirmationLoading />}>
      <OrderConfirmationContent />
    </Suspense>
  )
}