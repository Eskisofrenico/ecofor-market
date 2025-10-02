// ============================================
// DASHBOARD PAGE - REFACTORIZADO
// Página principal del dashboard usando componentes modulares
// ============================================

"use client"

import { useAuth } from "@/hooks/useAuth"
import { LoadingScreen } from "@/components/dashboard/LoadingScreen"
import { BackgroundDecorations } from "@/components/dashboard/BackgroundDecorations"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { WelcomeSection } from "@/components/dashboard/WelcomeSection"
import { DashboardCardsSection } from "@/components/dashboard/DashboardCardsSection"
import { Shield, Users } from "lucide-react"
import {
  NATURAL_USER_CARDS,
  EMPRESA_USER_CARDS,
  ADMIN_CARDS,
  VENDEDOR_CARDS,
} from "@/lib/config/dashboardCards"

export default function DashboardPage() {
  const {
    session,
    isLoading,
    isAdmin,
    isVendedor,
    isEmpresa,
    isValidated,
    userName,
    userEmail,
    userRole,
    userType,
  } = useAuth()

  // Mostrar loading screen mientras carga
  if (isLoading) {
    return <LoadingScreen />
  }

  // Si no hay sesión, el hook useAuth ya redirige
  if (!session) return null

  // Determinar qué tarjetas mostrar según el rol
  const getUserCards = () => {
    if (isAdmin) return null // Admin tiene su propio panel
    if (isVendedor) return null // Vendedor tiene su propio panel
    if (isEmpresa) return EMPRESA_USER_CARDS
    return NATURAL_USER_CARDS
  }

  const userCards = getUserCards()

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden">
      <BackgroundDecorations />

      <div className="relative z-10">
        {/* Header */}
        <DashboardHeader
          userName={userName || ''}
          userEmail={userEmail || ''}
          userRole={userRole || ''}
          userType={userType || ''}
          isEmpresa={isEmpresa}
          isValidated={isValidated}
          isAdmin={isAdmin}
        />

        {/* Main Content */}
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Welcome Section */}
            <div className="mb-8">
              <WelcomeSection
                userName={userName || ''}
                isEmpresa={isEmpresa}
                isValidated={isValidated}
              />
            </div>

            {/* Cards Section - Usuario Regular */}
            {!isAdmin && !isVendedor && userCards && (
              <DashboardCardsSection
                title="Acciones Rápidas"
                badgeText={isEmpresa ? "Portal Empresarial" : "Portal Personal"}
                badgeColor="text-emerald-700 border-emerald-300 bg-white/70"
                cards={userCards}
                isValidated={isValidated}
                gridCols={3}
                loadDynamicStats={true}  
              />
            )}

            {/* Cards Section - Vendedor */}
            {isVendedor && (
              <DashboardCardsSection
                title="Panel de Vendedor"
                badgeText="Vendedor"
                badgeIcon={Users}
                badgeColor="bg-blue-100 text-blue-800 px-4 py-2 border border-blue-300"
                cards={VENDEDOR_CARDS}
                isValidated={true}
                gridCols={3}
              />
            )}

            {/* Cards Section - Admin */}
            {isAdmin && (
              <DashboardCardsSection
                title="Panel de Administración"
                badgeText="Administrador"
                badgeIcon={Shield}
                badgeColor="bg-red-100 text-red-800 px-4 py-2 border border-red-300"
                cards={ADMIN_CARDS}
                isValidated={true}
                gridCols={4}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}