// ============================================
// COMPONENTE: DashboardCardsSection
// Sección que renderiza las tarjetas del dashboard según rol
// ============================================

"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { DashboardCard } from "./DashboardCard"
import type { DashboardCard as DashboardCardType } from "@/lib/config/dashboardCards"

interface DashboardCardsSectionProps {
  title: string
  badgeText?: string
  badgeIcon?: any
  badgeColor?: string
  cards: DashboardCardType[]
  isValidated: boolean
  gridCols?: 'auto' | 2 | 3 | 4
  loadDynamicStats?: boolean
}

interface DashboardStats {
  activeOrders: number
  pendingQuotes: number
  totalOrders: number
}

export function DashboardCardsSection({
  title,
  badgeText,
  badgeIcon: BadgeIcon,
  badgeColor = "bg-red-100 text-red-800 border-red-300",
  cards,
  isValidated,
  gridCols = 'auto',
  loadDynamicStats = false,
}: DashboardCardsSectionProps) {
  
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [updatedCards, setUpdatedCards] = useState<DashboardCardType[]>(cards)

  // Cargar estadísticas dinámicas
  useEffect(() => {
    const fetchStats = async () => {
      if (!loadDynamicStats || !isValidated) {
        return
      }

      try {
        const response = await fetch('/api/dashboard/stats')
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        }
      } catch (error) {
        console.error('Error loading dashboard stats:', error)
      }
    }

    fetchStats()
  }, [loadDynamicStats, isValidated])

  // Actualizar valores de las tarjetas cuando cambien las stats
  useEffect(() => {
    if (!stats) {
      setUpdatedCards(cards)
      return
    }

    const newCards = cards.map(card => {
      // Actualizar "Pedidos activos" para usuarios NATURAL
      if (card.id === 'pedidos' && card.metadata?.label === 'Pedidos activos:') {
        return {
          ...card,
          metadata: {
            ...card.metadata,
            value: stats.activeOrders
          }
        }
      }

      // Actualizar "Pedidos activos" para usuarios EMPRESA (tarjeta ordenes)
      if (card.id === 'ordenes' && card.metadata?.label === 'Pedidos activos:') {
        return {
          ...card,
          metadata: {
            ...card.metadata,
            value: stats.activeOrders
          }
        }
      }

      // Actualizar "Cotizaciones pendientes" para EMPRESA
      if (card.id === 'cotizaciones' && card.metadata?.label === 'Cotizaciones pendientes:') {
        return {
          ...card,
          metadata: {
            ...card.metadata,
            value: stats.pendingQuotes
          }
        }
      }

      return card
    })

    setUpdatedCards(newCards)
  }, [stats, cards])
  
  const getGridClass = () => {
    switch (gridCols) {
      case 2:
        return 'grid-cols-1 md:grid-cols-2'
      case 3:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      case 4:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
    }
  }

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {badgeText && (
          <Badge className={`px-4 py-2 ${badgeColor}`}>
            {BadgeIcon && <BadgeIcon className="w-4 h-4 mr-2" />}
            {badgeText}
          </Badge>
        )}
      </div>
      
      <div className={`grid ${getGridClass()} gap-6`}>
        {updatedCards.map((card) => (
          <DashboardCard
            key={card.id}
            card={card}
            disabled={!isValidated && card.id !== 'stock'}
          />
        ))}
      </div>
    </div>
  )
}