import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (!user) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        // Registrar login en ActivityLog y SessionLog
        try {
          await prisma.activityLog.create({
            data: {
              userId: user.id,
              action: "login",
              description: `Usuario ${user.name} inició sesión`,
              ipAddress: "127.0.0.1"
            }
          })

          // Crear nueva sesión
          await prisma.sessionLog.create({
            data: {
              userId: user.id,
              startTime: new Date(),
              ipAddress: "127.0.0.1"
            }
          })
        } catch (error) {
          console.error("Error logging activity:", error)
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          type: user.type,
          role: user.role,
          validated: user.validated
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.type = user.type
        token.role = user.role
        token.validated = user.validated
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.type = token.type as "NATURAL" | "EMPRESA"
        session.user.role = token.role as "USER" | "ADMIN" | "VENDEDOR"
        session.user.validated = token.validated as boolean
      }
      return session
    }
  },
  pages: {
    signIn: "/auth/login"
  }
}