import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { OrderStatus } from "@prisma/client"

// ============================================
// GET: Listar todos los pedidos
// ============================================

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Verificar autenticación y rol
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'VENDEDOR')) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    // Obtener parámetros de búsqueda desde URL
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') as OrderStatus | null
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Construir filtros
    const where: any = {}

    if (status) {
      where.status = status
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { company: { contains: search, mode: 'insensitive' } } }
      ]
    }

    // Obtener pedidos con datos relacionados
    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            type: true,
            company: true
          }
        },
        _count: {
          select: {
            items: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      skip: offset
    })

    // Calcular estadísticas por estado
    const allOrders = await prisma.order.findMany({
      select: {
        status: true
      }
    })

    const statsByStatus: Record<OrderStatus, number> = {
      RECIBIDO: 0,
      VALIDANDO: 0,
      APROBADO: 0,
      PREPARANDO: 0,
      LISTO: 0,
      EN_RUTA: 0,
      ENTREGADO: 0,
      COTIZACION: 0,
      CANCELADO: 0,
      RECHAZADO: 0,
      EN_ESPERA: 0
    }

    allOrders.forEach(order => {
      statsByStatus[order.status] = (statsByStatus[order.status] || 0) + 1
    })

    // Formatear respuesta
    const formattedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      shippingCost: Number(order.shippingCost),
      total: Number(order.total),
      shippingAddress: order.shippingAddress,
      shippingMethod: order.shippingMethod,
      shippingCity: order.shippingCity,
      shippingDate: order.shippingDate,
      deliveredDate: order.deliveredDate,
      estimatedDate: order.estimatedDate,
      trackingNumber: order.trackingNumber,
      customerNotes: order.customerNotes,
      adminNotes: order.adminNotes,
      processedBy: order.processedBy,
      assignedTo: order.assignedTo,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      user: order.user,
      _count: order._count
    }))

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      stats: {
        total: allOrders.length,
        byStatus: statsByStatus
      },
      pagination: {
        limit,
        offset,
        total: await prisma.order.count({ where })
      }
    })

  } catch (error) {
    console.error('[ADMIN ORDERS] Error:', error)
    return NextResponse.json(
      { 
        error: "Error al obtener pedidos",
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    )
  }
}

// ============================================
// POST: Crear pedido manual (admin)
// ============================================

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    const { 
      userId, 
      items, 
      shippingAddress, 
      shippingMethod,
      customerNotes,
      type = 'COMPRA'
    } = body

    // Validaciones básicas
    if (!userId || !items || items.length === 0 || !shippingAddress) {
      return NextResponse.json({ 
        error: "Datos incompletos" 
      }, { status: 400 })
    }

    // Verificar usuario
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json({ 
        error: "Usuario no encontrado" 
      }, { status: 404 })
    }

    // Generar número de pedido
    const lastOrder = await prisma.order.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { orderNumber: true }
    })

    let orderNumber: string
    if (lastOrder) {
      const match = lastOrder.orderNumber.match(/ECO-(\d{4})-(\d+)/)
      if (match) {
        const year = new Date().getFullYear()
        const lastNumber = parseInt(match[2])
        const newNumber = match[1] === year.toString() ? lastNumber + 1 : 1
        orderNumber = `ECO-${year}-${String(newNumber).padStart(3, '0')}`
      } else {
        orderNumber = `ECO-${new Date().getFullYear()}-001`
      }
    } else {
      orderNumber = `ECO-${new Date().getFullYear()}-001`
    }

    // Crear pedido con transacción
    const order = await prisma.$transaction(async (tx) => {
      // Calcular totales
      let subtotal = 0
      const orderItems = []

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        })

        if (!product) {
          throw new Error(`Producto ${item.productId} no encontrado`)
        }

        if (product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${product.name}`)
        }

        const unitPrice = user.type === 'EMPRESA' && product.wholesalePrice
          ? Number(product.wholesalePrice)
          : Number(product.basePrice)

        const itemSubtotal = unitPrice * item.quantity

        orderItems.push({
          productId: product.id,
          productSku: product.sku,
          productName: product.name,
          productUnit: product.unit,
          quantity: item.quantity,
          unitPrice,
          discount: 0,
          subtotal: itemSubtotal
        })

        subtotal += itemSubtotal
      }

      // Crear orden
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'RECIBIDO',
          type,
          subtotal,
          discountAmount: 0,
          shippingCost: 0,
          total: subtotal,
          shippingAddress,
          shippingMethod,
          customerNotes,
          items: {
            create: orderItems
          }
        },
        include: {
          user: true,
          items: {
            include: {
              product: true
            }
          }
        }
      })

      // Registrar actividad
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'order_created_manual',
          description: `Creó pedido ${orderNumber} manualmente`,
          metadata: {
            orderId: newOrder.id,
            orderNumber: newOrder.orderNumber,
            total: subtotal
          }
        }
      })

      return newOrder
    })

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: Number(order.total)
      },
      message: 'Pedido creado exitosamente'
    })

  } catch (error) {
    console.error('[CREATE ORDER] Error:', error)
    return NextResponse.json(
      { 
        error: "Error al crear pedido",
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    )
  }
}