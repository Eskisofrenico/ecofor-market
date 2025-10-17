import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const results: any = {
      timestamp: new Date().toISOString(),
      endpoint: '/api/admin-debug'
    }

    // Test 1: Session
    try {
      const session = await getServerSession(authOptions)
      results.session = {
        status: session ? '✅ Activa' : '❌ Sin sesión',
        userId: session?.user?.id || null,
        userEmail: session?.user?.email || null,
        userRole: session?.user?.role || null,
        isAdmin: session?.user?.role === 'ADMIN'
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

    // Test 3: User table access
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      const userCount = await prisma.user.count()
      const adminCount = await prisma.user.count({
        where: { role: 'ADMIN' }
      })
      const vendedorCount = await prisma.user.count({
        where: { role: 'VENDEDOR' }
      })
      
      results.userTable = {
        status: '✅ Tabla accesible',
        totalUsers: userCount,
        adminUsers: adminCount,
        vendedorUsers: vendedorCount
      }
      
      await prisma.$disconnect()
    } catch (userError) {
      results.userTable = {
        status: '❌ Error',
        error: userError instanceof Error ? userError.message : 'Unknown error'
      }
    }

    // Test 4: Import UserService
    try {
      const { UserService } = await import('@/services')
      results.userService = {
        status: '✅ Importado correctamente'
      }
    } catch (serviceError) {
      results.userService = {
        status: '❌ Error al importar',
        error: serviceError instanceof Error ? serviceError.message : 'Unknown error'
      }
    }

    // Test 5: Import middleware
    try {
      const { withAuth } = await import('@/lib/middleware/auth')
      const { withAdminAuth } = await import('@/lib/middleware/auth')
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
    console.error('Admin debug API error:', error)
    return NextResponse.json(
      { 
        error: 'Error en diagnóstico de admin',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
