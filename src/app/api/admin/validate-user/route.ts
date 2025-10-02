import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { userId, approved } = body

    if (!userId || typeof approved !== "boolean") {
      return NextResponse.json(
        { error: "Datos inválidos" },
        { status: 400 }
      )
    }

    if (approved) {
      // Aprobar usuario
      await prisma.user.update({
        where: { id: userId },
        data: {
          validated: true,
          validatedAt: new Date(),
          validatedBy: session.user.id
        }
      })

      return NextResponse.json({
        message: "Usuario aprobado exitosamente"
      })
    } else {
      // Rechazar usuario (eliminar de la base de datos)
      await prisma.user.delete({
        where: { id: userId }
      })

      return NextResponse.json({
        message: "Usuario rechazado y eliminado"
      })
    }

  } catch (error) {
    console.error("Error validating user:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}