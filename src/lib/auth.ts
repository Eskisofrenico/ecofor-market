import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"
import { getEnv } from "./env-validation"
// Import logger conditionally to avoid client-side issues
const getLogger = async () => {
  if (typeof window === 'undefined') {
    const { authLogger } = await import('@/lib/logger')
    return authLogger
  }
  return {
    loginAttempt: () => {},
    loginFailed: () => {},
    userNotFound: () => {},
    userNotValidated: () => {},
    loginSuccess: () => {},
    logout: () => {},
    redirect: () => {}
  }
}

// Función para extraer la IP real del cliente (solo para servidor)
async function getClientIP(): Promise<string> {
  try {
    const { headers } = await import('next/headers')
    const headersList = await headers()
    const xForwardedFor = headersList.get('x-forwarded-for')
    const xRealIp = headersList.get('x-real-ip')
    
    if (xForwardedFor) {
      // X-Forwarded-For puede contener múltiples IPs separadas por comas
      // La primera es la IP del cliente original
      const ips = xForwardedFor.split(',').map((ip: string) => ip.trim())
      return ips[0]
    }
    
    if (xRealIp) {
      return xRealIp
    }
    
    // Fallback a localhost si no se puede determinar la IP
    return "127.0.0.1"
  } catch (error) {
    console.error("Error extracting client IP:", error)
    return "127.0.0.1"
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const logger = await getLogger()
        logger.loginAttempt(credentials?.email || 'unknown')
        
        if (!credentials?.email || !credentials?.password) {
          logger.loginFailed(credentials?.email || 'unknown', 'Credenciales faltantes')
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (!user) {
          logger.userNotFound(credentials.email)
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        // Verificar si el usuario está validado
        if (!user.validated) {
          logger.userNotValidated(user.email)
          return null
        }

        // Registrar login en ActivityLog y SessionLog
        try {
          const clientIP = await getClientIP()
          
          await prisma.activityLog.create({
            data: {
              userId: user.id,
              action: "login",
              description: `Usuario ${user.name} inició sesión`,
              ipAddress: clientIP
            }
          })

          // Crear nueva sesión
          await prisma.sessionLog.create({
            data: {
              userId: user.id,
              startTime: new Date(),
              ipAddress: clientIP
            }
          })
        } catch (error) {
          console.error("Error logging activity:", error)
        }

        const userData = {
          id: user.id,
          email: user.email,
          name: user.name,
          type: user.type,
          role: user.role,
          validated: user.validated
        }

        logger.loginSuccess(user.id, user.email)
        return userData
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      try {
        const clientIP = await getClientIP()
        
        // Registrar el evento de signIn con IP real
        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: "signIn_success",
            description: `Usuario ${user.name} inició sesión exitosamente`,
            ipAddress: clientIP,
            metadata: {
              isNewUser: isNewUser || false,
              provider: account?.provider || "credentials"
            }
          }
        })
      } catch (error) {
        console.error("Error logging signIn event:", error)
      }
    },
    async signOut({ session, token }) {
      try {
        const clientIP = await getClientIP()
        
        // Actualizar sessionLog con tiempo de cierre
        await prisma.sessionLog.updateMany({
          where: {
            userId: token?.sub || session?.user?.id,
            endTime: null
          },
          data: {
            endTime: new Date(),
            ipAddress: clientIP
          }
        })

        // Registrar logout
        await prisma.activityLog.create({
          data: {
            userId: token?.sub || session?.user?.id,
            action: "signOut",
            description: `Usuario cerró sesión`,
            ipAddress: clientIP
          }
        })
      } catch (error) {
        console.error("Error logging signOut event:", error)
      }
    }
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
    },
    async redirect({ url, baseUrl }) {
      const logger = await getLogger()
      logger.redirect(url || 'unknown', baseUrl)
      
      // Si hay una URL específica y no es solo la base
      if (url && url !== baseUrl && url !== `${baseUrl}/`) {
        // Si es relativa, convertir a absoluta
        if (url.startsWith("/")) return `${baseUrl}${url}`
        // Si es absoluta y del mismo dominio, permitirla
        if (new URL(url).origin === baseUrl) return url
      }
      
      // Por defecto, redirigir al dashboard
      logger.redirect(baseUrl, `${baseUrl}/dashboard`)
      return `${baseUrl}/dashboard`
    }
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login"
  },
  debug: process.env.NODE_ENV === "development"
}
