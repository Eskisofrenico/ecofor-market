// src/app/mis-pedidos/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  ShoppingBag, 
  Search, 
  Calendar,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  ArrowLeft,
  Loader2,
  X,
  Download,
  MapPin,
  Phone,
  Mail
} from "lucide-react"

interface OrderItem {
  id: string
  productName: string
  productSku: string
  productUnit: string
  quantity: number
  unitPrice: number
  discount: number
  subtotal: number
  product: {
    name: string
    sku: string
    mainImage?: string
    category: {
      name: string
    }
  }
}

interface Order {
  id: string
  orderNumber: string
  status: string
  type: string
  subtotal: number
  discountAmount: number
  shippingCost: number
  total: number
  shippingAddress: string
  shippingMethod: string
  shippingCity?: string
  customerNotes?: string
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

const ORDER_STATUS_CONFIG = {
  RECIBIDO: {
    label: "Recibido",
    color: "bg-blue-500 text-white",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    icon: Clock,
    description: "Tu pedido ha sido recibido y está siendo procesado"
  },
  VALIDANDO: {
    label: "En Validación",
    color: "bg-yellow-500 text-white",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    icon: AlertCircle,
    description: "Estamos validando tu pedido y stock disponible"
  },
  APROBADO: {
    label: "Aprobado",
    color: "bg-green-500 text-white",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    icon: CheckCircle,
    description: "Tu pedido ha sido aprobado y será preparado pronto"
  },
  PREPARANDO: {
    label: "Preparando",
    color: "bg-orange-500 text-white",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    icon: Package,
    description: "Estamos preparando tu pedido para envío"
  },
  LISTO: {
    label: "Listo para Envío",
    color: "bg-purple-500 text-white",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    icon: Package,
    description: "Tu pedido está listo y será enviado pronto"
  },
  EN_RUTA: {
    label: "En Camino",
    color: "bg-indigo-500 text-white",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
    icon: Truck,
    description: "Tu pedido está en camino a su destino"
  },
  ENTREGADO: {
    label: "Entregado",
    color: "bg-emerald-600 text-white",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    icon: CheckCircle,
    description: "Tu pedido ha sido entregado exitosamente"
  },
  COTIZACION: {
    label: "Cotización",
    color: "bg-gray-500 text-white",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    icon: FileText,
    description: "Cotización pendiente de aprobación"
  },
  CANCELADO: {
    label: "Cancelado",
    color: "bg-red-500 text-white",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: X,
    description: "Este pedido ha sido cancelado"
  },
  RECHAZADO: {
    label: "Rechazado",
    color: "bg-red-500 text-white",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: X,
    description: "Este pedido ha sido rechazado"
  },
  EN_ESPERA: {
    label: "En Espera",
    color: "bg-gray-500 text-white",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    icon: Clock,
    description: "Tu pedido está en espera de procesamiento"
  }
}

const SHIPPING_METHOD_LABELS = {
  RETIRO_TIENDA: "Retiro en tienda",
  DESPACHO_GRATIS: "Despacho gratuito",
  RUTA_PROGRAMADA: "Ruta programada",
  COURIER: "Courier nacional"
}

export default function MisPedidosPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("")
  const [selectedType, setSelectedType] = useState<string>("")
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [stats, setStats] = useState({ active: 0, total: 0 })

  useEffect(() => {
    if (!session?.user?.validated) {
      router.push("/auth/login")
      return
    }
    loadOrders()
  }, [session, selectedStatus, selectedType, page])

  const loadOrders = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10"
      })

      if (selectedStatus) params.append("status", selectedStatus)
      if (selectedType) params.append("type", selectedType)

      const response = await fetch(`/api/orders?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al cargar pedidos")
      }

      if (page === 1) {
        setOrders(data.orders)
        // Calcular estadísticas
        const activeCount = data.orders.filter((o: Order) => 
          !['ENTREGADO', 'CANCELADO', 'RECHAZADO'].includes(o.status)
        ).length
        setStats({ active: activeCount, total: data.pagination.totalCount })
      } else {
        setOrders(prev => [...prev, ...data.orders])
      }

      setHasMore(data.pagination.hasMore)

    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar pedidos")
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredOrders = orders.filter(order =>
    order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.items.some(item => 
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.productSku.toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  const getStatusConfig = (status: string) => {
    return ORDER_STATUS_CONFIG[status as keyof typeof ORDER_STATUS_CONFIG] || {
      label: status,
      color: "bg-gray-500 text-white",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      icon: Clock,
      description: "Estado del pedido"
    }
  }

  const handleDownloadPDF = (orderId: string) => {
    window.open(`/api/orders/${orderId}/download-pdf`, '_blank')
  }

  if (!session?.user?.validated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Header con identidad ECOFOR */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  onClick={() => router.back()}
                  className="p-2 hover:bg-emerald-100"
                >
                  <ArrowLeft className="h-4 w-4 text-emerald-700" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
                    Mis Pedidos
                  </h1>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Historial y seguimiento de tus compras en ECOFOR Market
                  </p>
                </div>
              </div>
              <Button
                onClick={() => router.push("/catalogo")}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg"
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                Explorar Productos
              </Button>
            </div>

            {/* Resumen de estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 border-0">
                <CardContent className="p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-xs font-medium">Pedidos Activos</p>
                      <p className="text-2xl font-bold mt-1">{stats.active}</p>
                    </div>
                    <Package className="h-8 w-8 text-emerald-100" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white border-2 border-emerald-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs font-medium">Total de Pedidos</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
                    </div>
                    <ShoppingBag className="h-8 w-8 text-emerald-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white border-2 border-teal-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs font-medium">Últimos 30 días</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">
                        {filteredOrders.filter(o => {
                          const date = new Date(o.createdAt)
                          const thirtyDaysAgo = new Date()
                          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                          return date >= thirtyDaysAgo
                        }).length}
                      </p>
                    </div>
                    <Calendar className="h-8 w-8 text-teal-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Filtros mejorados */}
          <Card className="mb-4 shadow-lg border-0 bg-white/80 backdrop-blur">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por número de pedido, producto o SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 h-10 border-2 border-gray-200 focus:border-emerald-500 text-sm"
                  />
                </div>

                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value)
                    setPage(1)
                  }}
                  className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-sm font-medium"
                >
                  <option value="">Todos los estados</option>
                  {Object.entries(ORDER_STATUS_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>

                <select
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value)
                    setPage(1)
                  }}
                  className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-sm font-medium"
                >
                  <option value="">Todos los tipos</option>
                  <option value="COMPRA">Compras</option>
                  <option value="COTIZACION">Cotizaciones</option>
                </select>

                {(searchTerm || selectedStatus || selectedType) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedStatus("")
                      setSelectedType("")
                      setSearchTerm("")
                      setPage(1)
                    }}
                    size="sm"
                    className="border-2 border-gray-300 hover:bg-red-50 hover:border-red-300"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Limpiar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Lista de pedidos mejorada */}
          <div className="space-y-4">
            {loading && page === 1 ? (
              <div className="flex justify-center py-12">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-emerald-600 mx-auto mb-4" />
                  <p className="text-gray-600">Cargando tus pedidos...</p>
                </div>
              </div>
            ) : filteredOrders.length === 0 ? (
              <Card className="shadow-lg border-0">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ShoppingBag className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    No hay pedidos
                  </h3>
                  <p className="text-sm text-gray-500 mb-4 max-w-md mx-auto">
                    {searchTerm || selectedStatus || selectedType 
                      ? "No se encontraron pedidos con los filtros aplicados"
                      : "Aún no has realizado ningún pedido. Explora nuestro catálogo y encuentra los productos que necesitas."
                    }
                  </p>
                  <Button
                    onClick={() => router.push("/catalogo")}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                  >
                    <Package className="h-4 w-4 mr-2" />
                    Ver Catálogo de Productos
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredOrders.map((order) => {
                const statusConfig = getStatusConfig(order.status)
                const StatusIcon = statusConfig.icon

                return (
                  <Card key={order.id} className="overflow-hidden shadow-lg border-0 hover:shadow-xl transition-shadow">
                    {/* Barra de estado superior */}
                    <div className={`h-1 ${statusConfig.color.replace('text-white', '')}`} />
                    
                    <CardContent className="p-0">
                      <div className="p-4">
                        {/* Header con información principal */}
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                          <div className="flex-1 mb-3 md:mb-0">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="text-lg font-bold text-gray-900">{order.orderNumber}</h3>
                              <Badge className={`${statusConfig.color} px-2 py-0.5 text-xs`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusConfig.label}
                              </Badge>
                              {order.type === "COTIZACION" && (
                                <Badge variant="secondary" className="bg-purple-100 text-purple-800 text-xs">
                                  Cotización
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mb-1.5">{statusConfig.description}</p>
                            <div className="flex items-center space-x-3 text-xs text-gray-500">
                              <span className="flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {formatDate(order.createdAt)} · {formatTime(order.createdAt)}
                              </span>
                              <span>{order.items.length} productos</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end space-y-1.5">
                            <div className="text-right">
                              <p className="text-xs text-gray-500">Total del pedido</p>
                              <p className="text-xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
                                {formatPrice(order.total)}
                              </p>
                              {order.discountAmount > 0 && (
                                <p className="text-xs text-emerald-600 font-medium">
                                  Ahorro: {formatPrice(order.discountAmount)}
                                </p>
                              )}
                            </div>
                            <Button
                              onClick={() => handleDownloadPDF(order.id)}
                              variant="outline"
                              size="sm"
                              className="border-emerald-200 hover:bg-emerald-50 text-xs h-8"
                            >
                              <Download className="h-3 w-3 mr-1" />
                              Descargar PDF
                            </Button>
                          </div>
                        </div>

                        {/* Detalles del pedido en grid */}
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg ${statusConfig.bgColor} border ${statusConfig.borderColor}`}>
                          {/* Información de envío */}
                          <div>
                            <h4 className="font-bold text-sm text-gray-900 mb-2 flex items-center">
                              <MapPin className="h-3 w-3 mr-1 text-emerald-600" />
                              Información de Envío
                            </h4>
                            <div className="space-y-1 text-xs">
                              <p><span className="font-medium text-gray-700">Dirección:</span> {order.shippingAddress}</p>
                              {order.shippingCity && (
                                <p><span className="font-medium text-gray-700">Ciudad:</span> {order.shippingCity}</p>
                              )}
                              <p><span className="font-medium text-gray-700">Método:</span> {SHIPPING_METHOD_LABELS[order.shippingMethod as keyof typeof SHIPPING_METHOD_LABELS]}</p>
                              {order.customerNotes && (
                                <p><span className="font-medium text-gray-700">Notas:</span> {order.customerNotes}</p>
                              )}
                            </div>
                          </div>
                          
                          {/* Resumen de precios */}
                          <div>
                            <h4 className="font-bold text-sm text-gray-900 mb-2">Resumen de Precios</h4>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal:</span>
                                <span className="font-medium">{formatPrice(order.subtotal)}</span>
                              </div>
                              {order.discountAmount > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                  <span>Descuentos:</span>
                                  <span className="font-medium">-{formatPrice(order.discountAmount)}</span>
                                </div>
                              )}
                              <div className="flex justify-between">
                                <span className="text-gray-600">Envío:</span>
                                <span className="font-medium">{order.shippingCost === 0 ? "Gratis" : formatPrice(order.shippingCost)}</span>
                              </div>
                              <div className="flex justify-between font-bold text-sm border-t border-gray-300 pt-1 mt-1">
                                <span>Total:</span>
                                <span className="text-emerald-700">{formatPrice(order.total)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Lista de productos */}
                        <div className="mt-4">
                          <h4 className="font-bold text-sm text-gray-900 mb-2">Productos ({order.items.length})</h4>
                          <div className="space-y-2">
                            {order.items.map((item) => (
                              <div key={item.id} className="bg-white rounded-lg p-3 border border-gray-100 hover:border-emerald-200 transition-colors">
                                <div className="flex justify-between items-start">
                                  <div className="flex-1">
                                    <h5 className="font-semibold text-sm text-gray-900">{item.productName}</h5>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <Badge variant="secondary" className="text-xs bg-gray-100 px-1.5 py-0.5">
                                        SKU: {item.productSku}
                                      </Badge>
                                      <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-800 px-1.5 py-0.5">
                                        {item.product.category.name}
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">
                                      <span className="font-medium">{item.quantity} {item.productUnit}</span> × {formatPrice(item.unitPrice)}
                                      {item.discount > 0 && (
                                        <span className="text-emerald-600 ml-2 font-medium">
                                          ({item.discount}% descuento)
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <div className="text-right ml-3">
                                    <p className="font-bold text-sm text-gray-900">
                                      {formatPrice(item.subtotal)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>

          {/* Cargar más */}
          {hasMore && filteredOrders.length > 0 && (
            <div className="text-center mt-8">
              <Button
                onClick={() => setPage(prev => prev + 1)}
                disabled={loading}
                variant="outline"
                className="min-w-[200px] border-2 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-500"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Cargando...
                  </>
                ) : (
                  "Cargar más pedidos"
                )}
              </Button>
            </div>
          )}

          {/* Footer de contacto */}
          <Card className="mt-6 bg-gradient-to-r from-emerald-600 to-teal-600 border-0 text-white">
            <CardContent className="p-4">
              <div className="text-center">
                <h3 className="font-bold text-base mb-2">¿Necesitas ayuda con tu pedido?</h3>
                <p className="mb-3 text-sm text-emerald-100">Nuestro equipo está disponible para asistirte</p>
                <div className="flex flex-wrap gap-4 justify-center items-center text-sm">
                  <div className="flex items-center">
                    <Phone className="h-3 w-3 mr-1" />
                    <span>+56 41 332 0350</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-3 w-3 mr-1" />
                    <span>ventas@ecoformarket.cl</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}