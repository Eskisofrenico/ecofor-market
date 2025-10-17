import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // Verificar conexión a base de datos
    try {
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
      // Probar conexión básica
      await prisma.$queryRaw`SELECT 1`
      
      // Obtener algunos productos básicos
      const products = await prisma.product.findMany({
        where: {
          active: true,
          deletedAt: null
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        },
        take: 10,
        orderBy: {
          createdAt: 'desc'
        }
      })
      
      await prisma.$disconnect()
      
      return NextResponse.json({
        products: products.map(product => ({
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          basePrice: Number(product.basePrice),
          wholesalePrice: product.wholesalePrice ? Number(product.wholesalePrice) : null,
          stock: product.stock,
          mainImage: product.mainImage,
          category: product.category
        })),
        count: products.length
      })
      
    } catch (dbError) {
      console.error('Database error in products API:', dbError)
      return NextResponse.json(
        { 
          error: "Error conectando a la base de datos",
          details: dbError instanceof Error ? dbError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Products API error:', error)
    return NextResponse.json(
      { 
        error: 'Error interno',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
