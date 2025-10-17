import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const results: any = {
      timestamp: new Date().toISOString(),
      endpoint: '/api/system-status',
      status: 'checking'
    }

    // Test 1: Environment Variables
    results.environment = {
      nodeEnv: process.env.NODE_ENV,
      vercelUrl: process.env.VERCEL_URL,
      vercelRegion: process.env.VERCEL_REGION,
      databaseUrl: process.env.DATABASE_URL ? '✅ Configurada' : '❌ Faltante',
      nextAuthUrl: process.env.NEXTAUTH_URL ? '✅ Configurada' : '❌ Faltante',
      nextAuthSecret: process.env.NEXTAUTH_SECRET ? '✅ Configurada' : '❌ Faltante'
    }

    // Test 2: Database Connection
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      await prisma.$queryRaw`SELECT 1`
      
      const userCount = await prisma.user.count()
      const productCount = await prisma.product.count()
      const cartCount = await prisma.cart.count()
      
      await prisma.$disconnect()
      
      results.database = {
        status: '✅ Conectada',
        userCount,
        productCount,
        cartCount
      }
    } catch (dbError) {
      results.database = {
        status: '❌ Error',
        error: dbError instanceof Error ? dbError.message : 'Unknown error'
      }
    }

    // Test 3: Session System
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

    // Test 4: Service Imports
    const services = ['CartService', 'UserService', 'ProductService']
    results.services = {}
    
    for (const service of services) {
      try {
        const { [service]: ServiceClass } = await import('@/services')
        results.services[service] = '✅ Importado correctamente'
      } catch (serviceError) {
        results.services[service] = `❌ Error: ${serviceError instanceof Error ? serviceError.message : 'Unknown error'}`
      }
    }

    // Test 5: Middleware Imports
    const middlewares = ['withAuth', 'withAdminAuth', 'withCartRateLimit', 'withCSRFProtection']
    results.middleware = {}
    
    for (const middleware of middlewares) {
      try {
        if (middleware === 'withCSRFProtection') {
          const { withCSRFProtection } = await import('@/lib')
          results.middleware[middleware] = '✅ Importado correctamente'
        } else if (middleware === 'withCartRateLimit') {
          const { withCartRateLimit } = await import('@/lib/middleware/authWithRateLimit')
          results.middleware[middleware] = '✅ Importado correctamente'
        } else {
          const { [middleware]: MiddlewareClass } = await import('@/lib/middleware/auth')
          results.middleware[middleware] = '✅ Importado correctamente'
        }
      } catch (middlewareError) {
        results.middleware[middleware] = `❌ Error: ${middlewareError instanceof Error ? middlewareError.message : 'Unknown error'}`
      }
    }

    // Test 6: Redis (if configured)
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const { Redis } = await import('@upstash/redis')
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL!,
          token: process.env.UPSTASH_REDIS_REST_TOKEN!,
        })
        
        await redis.ping()
        results.redis = {
          status: '✅ Conectada',
          type: 'upstash'
        }
      } catch (redisError) {
        results.redis = {
          status: '❌ Error',
          error: redisError instanceof Error ? redisError.message : 'Unknown error'
        }
      }
    } else {
      results.redis = {
        status: '⚠️ No configurada',
        type: 'none'
      }
    }

    // Determine overall status
    const hasErrors = Object.values(results).some((value: any) => 
      typeof value === 'object' && value.status && value.status.includes('❌')
    )

    results.status = hasErrors ? '❌ Con errores' : '✅ Funcionando correctamente'

    return NextResponse.json(results)

  } catch (error) {
    console.error('System status API error:', error)
    return NextResponse.json(
      { 
        error: 'Error en diagnóstico del sistema',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        status: '❌ Error crítico'
      },
      { status: 500 }
    )
  }
}
