import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

// GET - Obtener carrito del usuario (versión simplificada)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Buscar carrito existente
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                basePrice: true,
                mainImage: true,
                stock: true
              }
            }
          }
        }
      }
    })

    // Si no existe carrito, crear uno
    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: session.user.id
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  basePrice: true,
                  mainImage: true,
                  stock: true
                }
              }
            }
          }
        }
      })
    }

    // Calcular totales
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = cart.items.reduce((sum, item) => sum + (Number(item.unitPrice) * item.quantity), 0)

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
        totalItems,
        subtotal
      }
    })

  } catch (error: any) {
    console.error("Error en /api/cart-fixed:", error)
    return NextResponse.json(
      {
        error: "Error al obtener el carrito",
        details: error.message
      },
      { status: 500 }
    )
  }
}

// POST - Agregar producto al carrito (versión simplificada)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { productId, quantity } = body

    if (!productId || !quantity || quantity <= 0) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    }

    // Verificar que el producto existe
    const product = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
    }

    // Obtener o crear carrito
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id }
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id }
      })
    }

    // Verificar si el producto ya está en el carrito
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: productId
        }
      }
    })

    if (existingItem) {
      // Actualizar cantidad
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity }
      })
    } else {
      // Agregar nuevo item
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: productId,
          quantity: quantity,
          unitPrice: product.basePrice
        }
      })
    }

    return NextResponse.json({
      message: "Producto agregado al carrito exitosamente"
    })

  } catch (error: any) {
    console.error("Error en /api/cart-fixed POST:", error)
    return NextResponse.json(
      {
        error: "Error al agregar producto al carrito",
        details: error.message
      },
      { status: 500 }
    )
  }
}
