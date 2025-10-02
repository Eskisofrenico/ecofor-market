import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      where: {
        active: true
      },
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        sku: true,
        basePrice: true,
        wholesalePrice: true,
        stock: true,
        brand: true,
        unit: true,
        featured: true,
        category: {
          select: {
            name: true,
            slug: true
          }
        }
      },
      orderBy: [
        { featured: 'desc' }, // Productos destacados primero
        { name: 'asc' }       // Luego por nombre alfabético
      ]
    })

    // Convertir Decimal a number para JSON
    const productsFormatted = products.map(product => ({
      ...product,
      basePrice: Number(product.basePrice),
      wholesalePrice: product.wholesalePrice ? Number(product.wholesalePrice) : null
    }))

    return NextResponse.json({
      products: productsFormatted
    })

  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}