// ============================================
// CUSTOM HOOK: useAuth
// Centraliza toda la lógica de autenticación y roles
// ============================================

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { ROUTES, USER_ROLES, USER_TYPES } from '@/lib/constants/dashboard'

interface UseAuthReturn {
  session: any
  status: 'loading' | 'authenticated' | 'unauthenticated'
  isLoading: boolean
  isAdmin: boolean
  isVendedor: boolean
  isUser: boolean
  isEmpresa: boolean
  isNatural: boolean
  isValidated: boolean
  userRole: string | undefined
  userType: string | undefined
  userName: string | null | undefined  // Acepta null
  userEmail: string | null | undefined  // Acepta null
}

export function useAuth(): UseAuthReturn {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Redirigir a login si no está autenticado
  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push(ROUTES.AUTH.LOGIN)
    }
  }, [session, status, router])

  // Computar valores derivados
  const userRole = session?.user?.role
  const userType = session?.user?.type
  
  const isAdmin = userRole === USER_ROLES.ADMIN
  const isVendedor = userRole === USER_ROLES.VENDEDOR
  const isUser = userRole === USER_ROLES.USER
  
  const isEmpresa = userType === USER_TYPES.EMPRESA
  const isNatural = userType === USER_TYPES.NATURAL
  
  const isValidated = session?.user?.validated || false

  return {
    session,
    status,
    isLoading: status === 'loading',
    isAdmin,
    isVendedor,
    isUser,
    isEmpresa,
    isNatural,
    isValidated,
    userRole,
    userType,
    userName: session?.user?.name,
    userEmail: session?.user?.email,
  }
}