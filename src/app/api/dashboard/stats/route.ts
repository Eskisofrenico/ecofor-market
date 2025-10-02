// src/app/api/dashboard/stats/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    // Contar pedidos activos (no finalizados)
    // Estados activos: RECIBIDO, VALIDANDO, APROBADO, PREPARANDO, LISTO, EN_RUTA, EN_ESPERA
    // Estados finales: ENTREGADO, CANCELADO, RECHAZADO
    const activeOrdersCount = await prisma.order.count({
      where: {
        userId: session.user.id,
        type: "COMPRA",
        status: {
          notIn: ["ENTREGADO", "CANCELADO", "RECHAZADO"]
        }
      }
    })

    // Contar cotizaciones pendientes
    const pendingQuotesCount = await prisma.order.count({
      where: {
        userId: session.user.id,
        type: "COTIZACION",
        status: {
          notIn: ["ENTREGADO", "CANCELADO", "RECHAZADO"]
        }
      }
    })

    // Contar total de pedidos
    const totalOrders = await prisma.order.count({
      where: {
        userId: session.user.id
      }
    })

    // Obtener el pedido más reciente
    const lastOrder = await prisma.order.findFirst({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        orderNumber: true,
        status: true,
        createdAt: true,
        total: true
      }
    })

    return NextResponse.json({
      activeOrders: activeOrdersCount,
      pendingQuotes: pendingQuotesCount,
      totalOrders: totalOrders,
      lastOrder: lastOrder ? {
        orderNumber: lastOrder.orderNumber,
        status: lastOrder.status,
        createdAt: lastOrder.createdAt.toISOString(),
        total: Number(lastOrder.total)
      } : null
    })

  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}