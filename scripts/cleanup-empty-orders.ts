// scripts/cleanup-empty-orders.ts
// Script para eliminar pedidos sin items

// Cargar variables de entorno PRIMERO
import { config } from 'dotenv'
config()

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function cleanupEmptyOrders() {
  try {
    console.log('🔍 Buscando pedidos sin items...')

    // Obtener todos los pedidos
    const allOrders = await prisma.order.findMany({
      include: {
        _count: {
          select: { items: true }
        }
      }
    })

    // Filtrar pedidos sin items
    const emptyOrders = allOrders.filter(order => order._count.items === 0)

    console.log(`📊 Encontrados ${emptyOrders.length} pedidos sin items de ${allOrders.length} totales`)

    if (emptyOrders.length === 0) {
      console.log('✅ No hay pedidos sin items para eliminar')
      return
    }

    // Mostrar lista de pedidos a eliminar
    console.log('\n📋 Pedidos que serán eliminados:')
    emptyOrders.forEach(order => {
      console.log(`  - ${order.orderNumber} (${order.status})`)
    })

    console.log('\n🗑️  Eliminando pedidos vacíos...')

    // Eliminar en transacción
    const result = await prisma.$transaction(async (tx) => {
      const orderIds = emptyOrders.map(o => o.id)

      // 1. Eliminar historial de estados
      const deletedHistory = await tx.orderStatusHistory.deleteMany({
        where: { orderId: { in: orderIds } }
      })

      // 2. Eliminar pedidos
      const deletedOrders = await tx.order.deleteMany({
        where: { id: { in: orderIds } }
      })

      return {
        deletedHistory: deletedHistory.count,
        deletedOrders: deletedOrders.count
      }
    })

    console.log('\n✅ Limpieza completada:')
    console.log(`   - ${result.deletedOrders} pedidos eliminados`)
    console.log(`   - ${result.deletedHistory} registros de historial eliminados`)

  } catch (error) {
    console.error('❌ Error durante la limpieza:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar
cleanupEmptyOrders()
  .then(() => {
    console.log('\n✨ Script completado exitosamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n💥 Error fatal:', error)
    process.exit(1)
  })