import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const results: any = {
      timestamp: new Date().toISOString(),
      endpoint: '/api/cart-debug'
    }

    // Test 1: Session
    try {
      const session = await getServerSession(authOptions)
      results.session = {
        status: session ? '✅ Activa' : '❌ Sin sesión',
        userId: session?.user?.id || null,
        userEmail: session?.user?.email || null,
        userRole: session?.user?.role || null
      }
    } catch (sessionError) {
      results.session = {
        status: '❌ Error',
        error: sessionError instanceof Error ? sessionError.message : 'Unknown error'
      }
    }

    // Test 2: Database connection
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      await prisma.$queryRaw`SELECT 1`
      results.database = {
        status: '✅ Conectada'
      }
      
      await prisma.$disconnect()
    } catch (dbError) {
      results.database = {
        status: '❌ Error',
        error: dbError instanceof Error ? dbError.message : 'Unknown error'
      }
    }

    // Test 3: Cart table structure
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      const cartCount = await prisma.cart.count()
      const cartItemCount = await prisma.cartItem.count()
      
      results.cartStructure = {
        status: '✅ Tablas accesibles',
        cartCount,
        cartItemCount
      }
      
      await prisma.$disconnect()
    } catch (cartError) {
      results.cartStructure = {
        status: '❌ Error',
        error: cartError instanceof Error ? cartError.message : 'Unknown error'
      }
    }

    // Test 4: Import CartService
    try {
      const { CartService } = await import('@/services')
      results.cartService = {
        status: '✅ Importado correctamente'
      }
    } catch (serviceError) {
      results.cartService = {
        status: '❌ Error al importar',
        error: serviceError instanceof Error ? serviceError.message : 'Unknown error'
      }
    }

    // Test 5: Import middleware
    try {
      const { withAuth } = await import('@/lib/middleware/auth')
      const { withCartRateLimit } = await import('@/lib/middleware/authWithRateLimit')
      results.middleware = {
        status: '✅ Middleware importado correctamente'
      }
    } catch (middlewareError) {
      results.middleware = {
        status: '❌ Error al importar middleware',
        error: middlewareError instanceof Error ? middlewareError.message : 'Unknown error'
      }
    }

    return NextResponse.json(results)

  } catch (error) {
    console.error('Cart debug API error:', error)
    return NextResponse.json(
      { 
        error: 'Error en diagnóstico de carrito',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
