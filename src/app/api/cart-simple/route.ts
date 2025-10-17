import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    // Verificar sesión
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar conexión a base de datos
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      // Probar conexión básica
      await prisma.$queryRaw`SELECT 1`
      
      // Obtener carrito del usuario
      const cart = await prisma.cart.findUnique({
        where: {
          userId: session.user.id
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  basePrice: true,
                  wholesalePrice: true,
                  mainImage: true
                }
              }
            }
          }
        }
      })
      
      await prisma.$disconnect()
      
      if (!cart) {
        return NextResponse.json({
          cart: {
            id: null,
            items: [],
            total: 0,
            subtotal: 0,
            itemCount: 0
          }
        })
      }
      
      return NextResponse.json({
        cart: {
          id: cart.id,
          items: cart.items.map(item => ({
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
            product: item.product
          })),
          itemCount: cart.items.length,
          subtotal: cart.items.reduce((sum, item) => sum + (Number(item.unitPrice) * item.quantity), 0),
          total: cart.items.reduce((sum, item) => sum + (Number(item.unitPrice) * item.quantity), 0)
        }
      })
      
    } catch (dbError) {
      console.error('Database error in cart API:', dbError)
      return NextResponse.json(
        { 
          error: "Error conectando a la base de datos",
          details: dbError instanceof Error ? dbError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Cart API error:', error)
    return NextResponse.json(
      { 
        error: 'Error interno',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
