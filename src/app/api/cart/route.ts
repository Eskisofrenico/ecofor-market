// src/app/api/cart/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { z } from "zod"
import { Decimal } from "@prisma/client/runtime/library"

// Interfaces para tipos
interface CartItemProduct {
  id: string
  name: string
  sku: string
  mainImage: string | null
  unit: string | null
  brand: string | null
  stock: number
  active: boolean
  category: {
    name: string
    slug: string
  } | null
}

interface CartItemWithProduct {
  id: string
  productId: string
  quantity: number
  unitPrice: Decimal
  discount: Decimal
  product: CartItemProduct
}

// Esquemas de validación
const addItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1).max(999)
})

const updateCartSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1).max(999)
  }))
})

// Helper: Calcular precio según tipo de usuario
async function getProductPrice(productId: string, userType: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId, active: true },
    select: {
      basePrice: true,
      wholesalePrice: true,
      stock: true,
      name: true
    }
  })

  if (!product) {
    throw new Error("Producto no disponible")
  }

  const price = userType === 'EMPRESA' && product.wholesalePrice 
    ? Number(product.wholesalePrice)
    : Number(product.basePrice)

  return { price, stock: product.stock, name: product.name }
}

// Helper: Obtener o crear carrito
async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              mainImage: true,
              unit: true,
              brand: true,
              stock: true,
              active: true,
              category: {
                select: { name: true, slug: true }
              }
            }
          }
        }
      }
    }
  })

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                mainImage: true,
                unit: true,
                brand: true,
                stock: true,
                active: true,
                category: {
                  select: { name: true, slug: true }
                }
              }
            }
          }
        }
      }
    })
  }

  return cart
}

// Helper: Calcular totales del carrito
function calculateCartTotals(items: CartItemWithProduct[]) {
  let totalItems = 0
  let subtotal = 0

  const enrichedItems = items
    .filter(item => item.product?.active)
    .map(item => {
      const itemSubtotal = item.quantity * Number(item.unitPrice)
      const discountAmount = itemSubtotal * (Number(item.discount) / 100)
      const itemTotal = itemSubtotal - discountAmount

      subtotal += itemTotal
      totalItems += item.quantity

      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        discount: Number(item.discount),
        subtotal: itemTotal,
        product: item.product
      }
    })

  return {
    items: enrichedItems,
    totalItems,
    subtotal,
    total: subtotal
  }
}

// GET - Obtener carrito del usuario
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const cart = await getOrCreateCart(session.user.id)
    const cartData = calculateCartTotals(cart.items)

    return NextResponse.json({
      cart: {
        id: cart.id,
        ...cartData
      }
    })

  } catch (error) {
    console.error("Error fetching cart:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST - Agregar producto al carrito
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productId, quantity } = addItemSchema.parse(body)

    // Verificar producto y obtener precio
    const { price, stock, name } = await getProductPrice(productId, session.user.type)

    // Obtener carrito
    const cart = await getOrCreateCart(session.user.id)

    // Verificar si el producto ya está en el carrito
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: productId
        }
      }
    })

    let newQuantity = quantity
    if (existingItem) {
      newQuantity = existingItem.quantity + quantity
    }

    // Verificar stock disponible
    if (stock < newQuantity) {
      return NextResponse.json(
        { error: `Stock insuficiente. Disponible: ${stock} unidades` },
        { status: 400 }
      )
    }

    // Actualizar o crear item
    const cartItem = existingItem
      ? await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: newQuantity,
            unitPrice: price,
            updatedAt: new Date()
          }
        })
      : await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: productId,
            quantity: quantity,
            unitPrice: price,
            discount: 0
          }
        })

    // Actualizar timestamp del carrito
    await prisma.cart.update({
      where: { id: cart.id },
      data: { updatedAt: new Date() }
    })

    // Log de actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: existingItem ? "cart_update_item" : "cart_add_item",
        description: `${existingItem ? 'Actualizó' : 'Agregó'} ${quantity} unidades de ${name} al carrito`,
        metadata: {
          productId,
          productName: name,
          quantity,
          unitPrice: price,
          totalQuantity: newQuantity
        }
      }
    })

    return NextResponse.json({
      message: existingItem 
        ? "Cantidad actualizada en el carrito" 
        : "Producto agregado al carrito",
      item: {
        id: cartItem.id,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        unitPrice: Number(cartItem.unitPrice)
      }
    }, { status: existingItem ? 200 : 201 })

  } catch (error) {
    console.error("Error adding to cart:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }

    if (error instanceof Error && error.message === "Producto no disponible") {
      return NextResponse.json(
        { error: "Producto no encontrado o no disponible" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PUT - Actualizar todo el carrito
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { items } = updateCartSchema.parse(body)

    // Obtener carrito
    const cart = await getOrCreateCart(session.user.id)

    // Verificar todos los productos y stock
    for (const item of items) {
      const { stock } = await getProductPrice(item.productId, session.user.type)
      if (stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para uno de los productos` },
          { status: 400 }
        )
      }
    }

    // Actualizar carrito en transacción
    await prisma.$transaction(async (tx) => {
      // Eliminar todos los items actuales
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id }
      })

      // Crear nuevos items
      for (const item of items) {
        const { price } = await getProductPrice(item.productId, session.user.type)
        await tx.cartItem.create({
          data: {
            cartId: cart.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: price,
            discount: 0
          }
        })
      }

      // Actualizar timestamp del carrito
      await tx.cart.update({
        where: { id: cart.id },
        data: { updatedAt: new Date() }
      })
    })

    // Log de actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: "cart_update_all",
        description: `Actualizó todo el carrito con ${items.length} productos`,
        metadata: {
          itemCount: items.length,
          products: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          }))
        }
      }
    })

    return NextResponse.json({
      message: "Carrito actualizado exitosamente"
    })

  } catch (error) {
    console.error("Error updating cart:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// DELETE - Limpiar carrito completamente
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    // Obtener carrito
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id }
    })

    if (!cart) {
      return NextResponse.json(
        { message: "El carrito ya está vacío" }
      )
    }

    // Eliminar todos los items
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    })

    // Actualizar timestamp del carrito
    await prisma.cart.update({
      where: { id: cart.id },
      data: { updatedAt: new Date() }
    })

    // Log de actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: "cart_clear",
        description: "Vació completamente el carrito",
        metadata: {
          cartId: cart.id
        }
      }
    })

    return NextResponse.json({
      message: "Carrito vaciado exitosamente"
    })

  } catch (error) {
    console.error("Error clearing cart:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}