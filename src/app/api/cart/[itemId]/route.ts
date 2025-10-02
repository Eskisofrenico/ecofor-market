// src/app/api/cart/[itemId]/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { z } from "zod"
import { Decimal } from "@prisma/client/runtime/library"

interface RouteParams {
  params: {
    itemId: string
  }
}

interface ProductForPricing {
  id: string
  name: string
  sku: string
  stock: number
  active: boolean
  basePrice: Decimal
  wholesalePrice: Decimal | null
}

// Esquemas de validación
const updateItemSchema = z.object({
  quantity: z.number().min(1).max(999)
})

// Helper: Verificar que el item pertenece al usuario
async function validateCartItemOwnership(itemId: string, userId: string) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: {
      cart: {
        select: { userId: true }
      },
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          active: true,
          basePrice: true,
          wholesalePrice: true
        }
      }
    }
  })

  if (!cartItem) {
    throw new Error("Item no encontrado")
  }

  if (cartItem.cart.userId !== userId) {
    throw new Error("No autorizado")
  }

  if (!cartItem.product.active) {
    throw new Error("Producto no disponible")
  }

  return cartItem
}

// Helper: Calcular precio según tipo de usuario
function calculatePrice(product: ProductForPricing, userType: string) {
  return userType === 'EMPRESA' && product.wholesalePrice 
    ? Number(product.wholesalePrice)
    : Number(product.basePrice)
}

// GET - Obtener detalles de un item específico del carrito
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const cartItem = await validateCartItemOwnership(params.itemId, session.user.id)

    const itemSubtotal = cartItem.quantity * Number(cartItem.unitPrice)
    const discountAmount = itemSubtotal * (Number(cartItem.discount) / 100)
    const itemTotal = itemSubtotal - discountAmount

    return NextResponse.json({
      item: {
        id: cartItem.id,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        unitPrice: Number(cartItem.unitPrice),
        discount: Number(cartItem.discount),
        subtotal: itemTotal,
        product: {
          id: cartItem.product.id,
          name: cartItem.product.name,
          sku: cartItem.product.sku,
          stock: cartItem.product.stock
        }
      }
    })

  } catch (error) {
    console.error("Error fetching cart item:", error)

    if (error instanceof Error) {
      if (error.message === "Item no encontrado") {
        return NextResponse.json(
          { error: "Item no encontrado" },
          { status: 404 }
        )
      }
      if (error.message === "No autorizado") {
        return NextResponse.json(
          { error: "No tienes permiso para ver este item" },
          { status: 403 }
        )
      }
      if (error.message === "Producto no disponible") {
        return NextResponse.json(
          { error: "El producto ya no está disponible" },
          { status: 410 }
        )
      }
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar cantidad de un item específico
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { quantity } = updateItemSchema.parse(body)

    // Verificar que el item pertenece al usuario
    const cartItem = await validateCartItemOwnership(params.itemId, session.user.id)

    // Verificar stock disponible
    if (cartItem.product.stock < quantity) {
      return NextResponse.json(
        { error: `Stock insuficiente. Disponible: ${cartItem.product.stock} unidades` },
        { status: 400 }
      )
    }

    // Calcular nuevo precio (por si cambió)
    const newPrice = calculatePrice(cartItem.product, session.user.type)

    // Actualizar item
    const updatedItem = await prisma.cartItem.update({
      where: { id: params.itemId },
      data: {
        quantity: quantity,
        unitPrice: newPrice,
        updatedAt: new Date()
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true
          }
        }
      }
    })

    // Actualizar timestamp del carrito
    await prisma.cart.update({
      where: { id: cartItem.cartId },
      data: { updatedAt: new Date() }
    })

    // Log de actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: "cart_update_item_quantity",
        description: `Actualizó cantidad de ${cartItem.product.name} a ${quantity} unidades`,
        metadata: {
          itemId: params.itemId,
          productId: cartItem.productId,
          productName: cartItem.product.name,
          previousQuantity: cartItem.quantity,
          newQuantity: quantity,
          unitPrice: newPrice
        }
      }
    })

    const itemSubtotal = quantity * newPrice
    const discountAmount = itemSubtotal * (Number(updatedItem.discount) / 100)
    const itemTotal = itemSubtotal - discountAmount

    return NextResponse.json({
      message: "Cantidad actualizada exitosamente",
      item: {
        id: updatedItem.id,
        productId: updatedItem.productId,
        quantity: updatedItem.quantity,
        unitPrice: Number(updatedItem.unitPrice),
        discount: Number(updatedItem.discount),
        subtotal: itemTotal,
        product: updatedItem.product
      }
    })

  } catch (error) {
    console.error("Error updating cart item:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      )
    }

    if (error instanceof Error) {
      if (error.message === "Item no encontrado") {
        return NextResponse.json(
          { error: "Item no encontrado" },
          { status: 404 }
        )
      }
      if (error.message === "No autorizado") {
        return NextResponse.json(
          { error: "No tienes permiso para modificar este item" },
          { status: 403 }
        )
      }
      if (error.message === "Producto no disponible") {
        return NextResponse.json(
          { error: "El producto ya no está disponible" },
          { status: 410 }
        )
      }
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar item específico del carrito
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.validated) {
      return NextResponse.json(
        { error: "Usuario no autorizado o no validado" },
        { status: 401 }
      )
    }

    // Verificar que el item pertenece al usuario
    const cartItem = await validateCartItemOwnership(params.itemId, session.user.id)

    // Eliminar item del carrito
    await prisma.cartItem.delete({
      where: { id: params.itemId }
    })

    // Actualizar timestamp del carrito
    await prisma.cart.update({
      where: { id: cartItem.cartId },
      data: { updatedAt: new Date() }
    })

    // Log de actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: "cart_remove_item",
        description: `Eliminó ${cartItem.product.name} del carrito`,
        metadata: {
          itemId: params.itemId,
          productId: cartItem.productId,
          productName: cartItem.product.name,
          quantity: cartItem.quantity,
          unitPrice: Number(cartItem.unitPrice)
        }
      }
    })

    return NextResponse.json({
      message: "Producto eliminado del carrito exitosamente",
      removedItem: {
        id: cartItem.id,
        productId: cartItem.productId,
        productName: cartItem.product.name,
        quantity: cartItem.quantity
      }
    })

  } catch (error) {
    console.error("Error removing cart item:", error)

    if (error instanceof Error) {
      if (error.message === "Item no encontrado") {
        return NextResponse.json(
          { error: "Item no encontrado" },
          { status: 404 }
        )
      }
      if (error.message === "No autorizado") {
        return NextResponse.json(
          { error: "No tienes permiso para eliminar este item" },
          { status: 403 }
        )
      }
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}