import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    const roleUsers = await prisma.user.findMany({
      where: {
        role: {
          in: ["ADMIN", "VENDEDOR"]
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        rut: true,
        role: true,
        validated: true,
        createdAt: true
      },
      orderBy: [
        { role: "asc" }, // ADMIN primero, luego VENDEDOR
        { createdAt: "desc" }
      ]
    })

    return NextResponse.json({
      users: roleUsers
    })

  } catch (error) {
    console.error("Error fetching role users:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}