import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"
import { z } from "zod"

// Interface para datos de actualización del usuario
interface UserUpdateData {
  name?: string
  phone?: string
  company?: string
  businessType?: string
  billingAddress?: string
  shippingAddress?: string
  password?: string
  updatedAt: Date
}

// Schema para validar datos de actualización del perfil
const updateProfileSchema = z.object({
  name: z.string().min(2, "Nombre debe tener al menos 2 caracteres").optional(),
  phone: z.string().min(9, "Teléfono debe tener al menos 9 caracteres").optional(),
  
  // Campos específicos para empresas
  company: z.string().optional(),
  businessType: z.string().optional(),
  billingAddress: z.string().optional(),
  shippingAddress: z.string().optional(),
  
  // Cambio de contraseña (opcional)
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "Nueva contraseña debe tener al menos 6 caracteres").optional(),
  confirmPassword: z.string().optional()
}).refine((data) => {
  // Si se proporciona nueva contraseña, debe coincidir con confirmación
  if (data.newPassword && data.newPassword !== data.confirmPassword) {
    return false
  }
  // Si se proporciona nueva contraseña, debe haber contraseña actual
  if (data.newPassword && !data.currentPassword) {
    return false
  }
  return true
}, {
  message: "Las contraseñas no coinciden o falta la contraseña actual"
})

// GET - Obtener datos del perfil
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    // Obtener datos completos del usuario de la base de datos
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        rut: true,
        phone: true,
        type: true,
        role: true,
        validated: true,
        validatedAt: true,
        createdAt: true,
        updatedAt: true,
        
        // Datos empresariales
        company: true,
        businessType: true,
        billingAddress: true,
        shippingAddress: true,
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      user: user
    })

  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PUT - Actualizar datos del perfil
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validar datos de entrada
    const validationResult = updateProfileSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.issues[0].message },
        { status: 400 }
      )
    }

    const validatedData = validationResult.data

    // Obtener usuario actual para validaciones
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        password: true,
        type: true,
        email: true,
        rut: true
      }
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    // Preparar datos a actualizar
    const updateData: UserUpdateData = {
      updatedAt: new Date()
    }

    // Campos básicos que siempre se pueden actualizar
    if (validatedData.name) updateData.name = validatedData.name
    if (validatedData.phone) updateData.phone = validatedData.phone

    // Campos específicos para empresas
    if (currentUser.type === "EMPRESA") {
      if (validatedData.company !== undefined) updateData.company = validatedData.company
      if (validatedData.businessType !== undefined) updateData.businessType = validatedData.businessType
      if (validatedData.billingAddress !== undefined) updateData.billingAddress = validatedData.billingAddress
      if (validatedData.shippingAddress !== undefined) updateData.shippingAddress = validatedData.shippingAddress
    }

    // Manejo de cambio de contraseña
    if (validatedData.newPassword && validatedData.currentPassword) {
      // Verificar contraseña actual
      const isCurrentPasswordValid = await bcrypt.compare(
        validatedData.currentPassword,
        currentUser.password
      )

      if (!isCurrentPasswordValid) {
        return NextResponse.json(
          { error: "La contraseña actual es incorrecta" },
          { status: 400 }
        )
      }

      // Hashear nueva contraseña
      const hashedNewPassword = await bcrypt.hash(validatedData.newPassword, 10)
      updateData.password = hashedNewPassword
    }

    // Realizar la actualización
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        rut: true,
        phone: true,
        type: true,
        role: true,
        validated: true,
        createdAt: true,
        updatedAt: true,
        company: true,
        businessType: true,
        billingAddress: true,
        shippingAddress: true,
      }
    })

    // Registrar actividad
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: "profile_update",
        description: "Usuario actualizó su perfil",
        ipAddress: request.headers.get('x-forwarded-for') || "127.0.0.1"
      }
    })

    return NextResponse.json({
      message: "Perfil actualizado exitosamente",
      user: updatedUser
    })

  } catch (error) {
    console.error("Error updating user profile:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PATCH - Para actualizaciones parciales específicas (futuro uso)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    // Este endpoint puede usarse para actualizaciones muy específicas
    // como cambiar solo la foto de perfil, preferencias de notificación, etc.
    
    return NextResponse.json({
      message: "Funcionalidad en desarrollo"
    })

  } catch (error) {
    console.error("Error in PATCH profile:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}