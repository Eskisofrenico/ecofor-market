import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'VENDEDOR')) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { trackingNumber, currentOrderId } = await request.json()

    if (!trackingNumber) {
      return NextResponse.json({ exists: false })
    }

    const existingOrder = await prisma.order.findFirst({
      where: {
        trackingNumber: trackingNumber,
        NOT: {
          id: currentOrderId
        }
      },
      select: {
        id: true,
        orderNumber: true
      }
    })

    if (existingOrder) {
      return NextResponse.json({
        exists: true,
        orderNumber: existingOrder.orderNumber
      })
    }

    return NextResponse.json({ exists: false })
  } catch (error) {
    console.error('Error checking tracking:', error)
    return NextResponse.json(
      { error: 'Error al verificar número de seguimiento' },
      { status: 500 }
    )
  }
}