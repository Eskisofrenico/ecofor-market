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

    const pendingUsers = await prisma.user.findMany({
      where: {
        validated: false
      },
      select: {
        id: true,
        name: true,
        email: true,
        rut: true,
        phone: true,
        type: true,
        company: true,
        businessType: true,
        billingAddress: true,
        shippingAddress: true,
        createdAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json({
      users: pendingUsers
    })

  } catch (error) {
    console.error("Error fetching pending users:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}