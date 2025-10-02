// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { z } from "zod"
import { OrderStatus, OrderType } from "@prisma/client"

// Interfaces para tipos
interface OrderWhereCondition {
  userId: string
  status?: OrderStatus
  type?: OrderType
}

// Esquemas de validación
const orderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1).max(999),
  unitPrice: z.number().min(0),
  discount: z.number().min(0).max(100).default(0)
})

const createOrderSchema = z.object({
  type: z.enum(["COMPRA", "COTIZACION"]).default("COMPRA"),
  items: z.array(orderItemSchema).min(1),
  shippingAddress: z.string().min(5),
  billingAddress: z.string().optional(),
  shippingMethod: z.enum([
    "RETIRO_TIENDA",
    "DESPACHO_GRATIS", 
    "RUTA_PROGRAMADA",
    "COURIER",
    "DESPACHO_ESPECIAL"
  ]).default("RETIRO_TIENDA"),
  shippingCity: z.string().optional(),
  shippingZone: z.string().optional(),
  customerNotes: z.string().optional(),
  estimatedDate: z.string().optional().transform(val => val ? new Date(val) : undefined)
})

const orderFiltersSchema = z.object({
  status: z.enum([
    "RECIBIDO", "VALIDANDO", "APROBADO", "PREPARANDO", 
    "LISTO", "EN_RUTA", "ENTREGADO", "COTIZACION", 
    "CANCELADO", "RECHAZADO", "EN_ESPERA"
  ]).optional().nullable().transform(val => val || undefined),
  type: z.enum(["COMPRA", "COTIZACION"]).optional().nullable().transform(val => val || undefined),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(10)
})

// Función para generar número de orden único
async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `ECO-${year}-`
  
  // Obtener el último número de orden del año
  const lastOrder = await prisma.order.findFirst({
    where: {
      orderNumber: {
        startsWith: prefix
      }
    },
    orderBy: {
      orderNumber: 'desc'
    }
  })

  let nextNumber = 1
  if (lastOrder) {
    const lastNumber = parseInt(lastOrder.orderNumber.split('-')[2])
    nextNumber = lastNumber + 1
  }

  return `${prefix}${nextNumber.toString().padStart(3, '0')}`
}

// POST - Crear nuevo pedido
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createOrderSchema.parse(body)

    // Verificar que todos los productos existen y tienen stock
    const productIds = validatedData.items.map(item => item.productId)
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        active: true
      }
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "Algunos productos no están disponibles" },
        { status: 400 }
      )
    }

    // Verificar stock disponible
    for (const item of validatedData.items) {
      const product = products.find(p => p.id === item.productId)
      if (!product || product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product?.name || 'producto'}` },
          { status: 400 }
        )
      }
    }

    // Calcular precios y totales
    let subtotal = 0
    let discountAmount = 0

    const orderItems = validatedData.items.map(item => {
      const product = products.find(p => p.id === item.productId)!
      
      // Usar precio base o mayorista según el tipo de usuario
      const basePrice = session.user.type === 'EMPRESA' && product.wholesalePrice 
        ? Number(product.wholesalePrice)
        : Number(product.basePrice)

      const itemSubtotal = item.quantity * basePrice
      const itemDiscount = itemSubtotal * (item.discount / 100)
      const itemTotal = itemSubtotal - itemDiscount

      subtotal += itemTotal
      discountAmount += itemDiscount

      return {
        productId: item.productId,
        productSku: product.sku,
        productName: product.name,
        productUnit: product.unit,
        quantity: item.quantity,
        unitPrice: basePrice,
        discount: item.discount,
        subtotal: itemTotal
      }
    })

    // Calcular costo de envío
    let shippingCost = 0
    if (validatedData.shippingMethod === "DESPACHO_GRATIS") {
      shippingCost = subtotal >= 35000 ? 0 : 5000 // Gratis sobre $35,000
    } else if (validatedData.shippingMethod === "COURIER") {
      shippingCost = 8000 // Costo fijo courier
    }

    const total = subtotal + shippingCost

    // Generar número de orden
    const orderNumber = await generateOrderNumber()

    // Crear pedido en una transacción
    const order = await prisma.$transaction(async (tx) => {
      // 1. Crear el pedido
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          status: "RECIBIDO",
          type: validatedData.type,
          subtotal,
          discountAmount,
          shippingCost,
          total,
          shippingAddress: validatedData.shippingAddress,
          billingAddress: validatedData.billingAddress || validatedData.shippingAddress,
          shippingMethod: validatedData.shippingMethod,
          shippingCity: validatedData.shippingCity,
          shippingZone: validatedData.shippingZone,
          customerNotes: validatedData.customerNotes,
          estimatedDate: validatedData.estimatedDate
        }
      })

      // 2. Crear los items del pedido
      await tx.orderItem.createMany({
        data: orderItems.map(item => ({
          ...item,
          orderId: newOrder.id
        }))
      })

      // 3. Actualizar stock de productos (solo para compras, no cotizaciones)
      if (validatedData.type === "COMPRA") {
        for (const item of validatedData.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                decrement: item.quantity
              }
            }
          })
        }
      }

      // 4. Crear historial de estado inicial
      await tx.orderStatusHistory.create({
        data: {
          orderId: newOrder.id,
          fromStatus: null,
          toStatus: "RECIBIDO",
          changedBy: session.user.id,
          reason: validatedData.type === "COMPRA" ? "Pedido creado por el cliente" : "Cotización solicitada",
          notes: validatedData.customerNotes
        }
      })

      // 5. Log de actividad
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: validatedData.type === "COMPRA" ? "order_created" : "quote_requested",
          description: `${validatedData.type.toLowerCase()} ${newOrder.orderNumber} creada`,
          metadata: {
            orderId: newOrder.id,
            orderNumber: newOrder.orderNumber,
            total: total,
            itemCount: validatedData.items.length
          }
        }
      })

      return newOrder
    })

    // Retornar el pedido creado con sus items
    const orderWithItems = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                sku: true,
                mainImage: true,
                unit: true
              }
            }
          }
        },
        user: {
          select: {
            name: true,
            email: true,
            type: true
          }
        }
      }
    })

    return NextResponse.json({
      message: validatedData.type === "COMPRA" ? "Pedido creado exitosamente" : "Cotización solicitada exitosamente",
      order: orderWithItems
    }, { status: 201 })

  } catch (error) {
    console.error("Error creating order:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// GET - Obtener pedidos del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    // Extraer y limpiar parámetros
    const rawFilters = {
      status: searchParams.get('status') || undefined,
      type: searchParams.get('type') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10')
    }

    // Validar con esquema corregido
    const validatedFilters = orderFiltersSchema.parse(rawFilters)

    // Construir condiciones de filtro
    const where: OrderWhereCondition = {
      userId: session.user.id
    }

    if (validatedFilters.status) {
      where.status = validatedFilters.status as OrderStatus
    }

    if (validatedFilters.type) {
      where.type = validatedFilters.type as OrderType
    }

    // Calcular paginación
    const skip = (validatedFilters.page - 1) * validatedFilters.limit

    // Obtener pedidos con información relacionada
    const [orders, totalCount] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                select: {
                  name: true,
                  sku: true,
                  mainImage: true,
                  category: {
                    select: {
                      name: true
                    }
                  }
                }
              }
            }
          },
          statusHistory: {
            orderBy: {
              changedAt: 'desc'
            },
            take: 1
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: validatedFilters.limit
      }),
      prisma.order.count({ where })
    ])

    const totalPages = Math.ceil(totalCount / validatedFilters.limit)

    return NextResponse.json({
      orders,
      pagination: {
        page: validatedFilters.page,
        limit: validatedFilters.limit,
        totalCount,
        totalPages,
        hasMore: validatedFilters.page < totalPages
      }
    })

  } catch (error) {
    console.error("Error fetching orders:", error)
    if (error instanceof z.ZodError) {
      console.error("Validation error details:", error.issues)
      return NextResponse.json(
        { error: "Parámetros de filtro inválidos", details: error.issues },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}