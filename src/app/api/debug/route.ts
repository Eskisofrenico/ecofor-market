import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const results: any = {
      timestamp: new Date().toISOString(),
      environment: {
        nodeEnv: process.env.NODE_ENV,
        vercelUrl: process.env.VERCEL_URL,
        vercelRegion: process.env.VERCEL_REGION
      },
      variables: {
        databaseUrl: process.env.DATABASE_URL ? '✅ Configurada' : '❌ Faltante',
        nextAuthUrl: process.env.NEXTAUTH_URL ? '✅ Configurada' : '❌ Faltante',
        nextAuthSecret: process.env.NEXTAUTH_SECRET ? '✅ Configurada' : '❌ Faltante',
        upstashRedisUrl: process.env.UPSTASH_REDIS_REST_URL ? '✅ Configurada' : '❌ Faltante',
        upstashRedisToken: process.env.UPSTASH_REDIS_REST_TOKEN ? '✅ Configurada' : '❌ Faltante'
      }
    }

    // Test database connection
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      await prisma.$queryRaw`SELECT 1`
      
      // Test basic queries
      const userCount = await prisma.user.count()
      const productCount = await prisma.product.count()
      const categoryCount = await prisma.category.count()
      
      await prisma.$disconnect()
      
      results.database = {
        status: '✅ Conectada',
        userCount,
        productCount,
        categoryCount
      }
    } catch (dbError) {
      results.database = {
        status: '❌ Error',
        error: dbError instanceof Error ? dbError.message : 'Unknown error'
      }
    }

    // Test session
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

    // Test Redis (if configured)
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

    return NextResponse.json(results)

  } catch (error) {
    console.error('Debug API error:', error)
    return NextResponse.json(
      { 
        error: 'Error en diagnóstico',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
