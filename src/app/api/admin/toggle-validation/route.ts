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
    const { userId, validated } = body

    if (!userId || typeof validated !== "boolean") {
      return NextResponse.json(
        { error: "Datos inválidos" },
        { status: 400 }
      )
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        validated: validated,
        validatedAt: validated ? new Date() : null,
        validatedBy: validated ? session.user.id : null
      }
    })

    return NextResponse.json({
      message: `Usuario ${validated ? 'validado' : 'desactivado'} exitosamente`
    })

  } catch (error) {
    console.error("Error toggling validation:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}