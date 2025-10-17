// src/lib/cache.ts
import { createClient, RedisClientType } from 'redis'
import logger from './logger'

class CacheService {
  private client: RedisClientType | null = null
  private isConnected = false

  constructor() {
    this.initializeClient()
  }

  private async initializeClient() {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'
      
      this.client = createClient({
        url: redisUrl,
        socket: {
          connectTimeout: 5000
        }
      })

      this.client.on('error', (err) => {
        logger.error('Redis Client Error:', err)
        this.isConnected = false
      })

      this.client.on('connect', () => {
        logger.info('Redis client connected')
        this.isConnected = true
      })

      this.client.on('disconnect', () => {
        logger.warn('Redis client disconnected')
        this.isConnected = false
      })

      await this.client.connect()
    } catch (error) {
      logger.error('Failed to initialize Redis client:', error)
      this.client = null
    }
  }

  private async ensureConnection() {
    if (!this.client || !this.isConnected) {
      await this.initializeClient()
    }
  }

  // Métodos genéricos de caché
  async get<T>(key: string): Promise<T | null> {
    try {
      await this.ensureConnection()
      if (!this.client) return null

      const value = await this.client.get(key)
      return value ? JSON.parse(value) : null
    } catch (error) {
      logger.error(`Error getting cache key ${key}:`, error)
      return null
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    try {
      await this.ensureConnection()
      if (!this.client) return false

      const serialized = JSON.stringify(value)
      
      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, serialized)
      } else {
        await this.client.set(key, serialized)
      }
      
      return true
    } catch (error) {
      logger.error(`Error setting cache key ${key}:`, error)
      return false
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      await this.ensureConnection()
      if (!this.client) return false

      await this.client.del(key)
      return true
    } catch (error) {
      logger.error(`Error deleting cache key ${key}:`, error)
      return false
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      await this.ensureConnection()
      if (!this.client) return false

      const result = await this.client.exists(key)
      return result === 1
    } catch (error) {
      logger.error(`Error checking cache key ${key}:`, error)
      return false
    }
  }

  // Métodos específicos para productos y categorías
  async getProduct(productId: string) {
    return this.get(`product:${productId}`)
  }

  async setProduct(productId: string, product: unknown, ttlSeconds = 3600) {
    return this.set(`product:${productId}`, product, ttlSeconds)
  }

  async deleteProduct(productId: string) {
    await this.del(`product:${productId}`)
    await this.del('products:all')
    await this.del('products:active')
    await this.del('products:featured')
  }

  async getProducts(categoryId?: string, active?: boolean, featured?: boolean) {
    let key = 'products'
    if (categoryId) key += `:category:${categoryId}`
    if (active) key += ':active'
    if (featured) key += ':featured'
    
    return this.get(key)
  }

  async setProducts(products: unknown[], categoryId?: string, active?: boolean, featured?: boolean, ttlSeconds = 1800) {
    let key = 'products'
    if (categoryId) key += `:category:${categoryId}`
    if (active) key += ':active'
    if (featured) key += ':featured'
    
    return this.set(key, products, ttlSeconds)
  }

  async getCategories() {
    return this.get('categories:all')
  }

  async setCategories(categories: unknown[], ttlSeconds = 3600) {
    return this.set('categories:all', categories, ttlSeconds)
  }

  async deleteCategory(categoryId: string) {
    await this.del(`category:${categoryId}`)
    await this.del('categories:all')
  }

  async getCategory(categoryId: string) {
    return this.get(`category:${categoryId}`)
  }

  async setCategory(categoryId: string, category: unknown, ttlSeconds = 3600) {
    return this.set(`category:${categoryId}`, category, ttlSeconds)
  }

  // Métodos para invalidar caché relacionado
  async invalidateProductCache() {
    try {
      await this.ensureConnection()
      if (!this.client) return

      // Obtener todas las claves de productos
      const keys = await this.client.keys('product:*')
      const productListKeys = await this.client.keys('products:*')
      
      const allKeys = [...keys, ...productListKeys]
      
      if (allKeys.length > 0) {
        await this.client.del(allKeys)
        logger.info(`Invalidated ${allKeys.length} product cache keys`)
      }
    } catch (error) {
      logger.error('Error invalidating product cache:', error)
    }
  }

  async invalidateCategoryCache() {
    try {
      await this.ensureConnection()
      if (!this.client) return

      const keys = await this.client.keys('category:*')
      const categoryListKeys = await this.client.keys('categories:*')
      
      const allKeys = [...keys, ...categoryListKeys]
      
      if (allKeys.length > 0) {
        await this.client.del(allKeys)
        logger.info(`Invalidated ${allKeys.length} category cache keys`)
      }
    } catch (error) {
      logger.error('Error invalidating category cache:', error)
    }
  }

  // Método para limpiar todo el caché
  async clearAll() {
    try {
      await this.ensureConnection()
      if (!this.client) return

      await this.client.flushAll()
      logger.info('Cache cleared successfully')
    } catch (error) {
      logger.error('Error clearing cache:', error)
    }
  }

  // Método para obtener estadísticas del caché
  async getStats() {
    try {
      await this.ensureConnection()
      if (!this.client) return null

      const info = await this.client.info('memory')
      const dbSize = await this.client.dbSize()
      
      return {
        connected: this.isConnected,
        dbSize,
        memoryInfo: info
      }
    } catch (error) {
      logger.error('Error getting cache stats:', error)
      return null
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.quit()
      this.isConnected = false
    }
  }
}

// Instancia singleton
export const cache = new CacheService()

// Helper functions para uso común
export const cacheHelpers = {
  // TTL por defecto en segundos
  TTL: {
    PRODUCTS: 1800,      // 30 minutos
    CATEGORIES: 3600,    // 1 hora
    PRODUCT_DETAIL: 3600, // 1 hora
    USER_SESSION: 86400,  // 24 horas
    API_RESPONSE: 300     // 5 minutos
  },

  // Generar claves de caché
  keys: {
    product: (id: string) => `product:${id}`,
    products: (filters?: { categoryId?: string; active?: boolean; featured?: boolean }) => {
      let key = 'products'
      if (filters?.categoryId) key += `:category:${filters.categoryId}`
      if (filters?.active) key += ':active'
      if (filters?.featured) key += ':featured'
      return key
    },
    categories: () => 'categories:all',
    category: (id: string) => `category:${id}`,
    userSession: (userId: string) => `user:session:${userId}`,
    userCart: (userId: string) => `user:cart:${userId}`,
    userOrders: (userId: string, filters?: string) => `user:orders:${userId}${filters ? `:${filters}` : ''}`
  }
}
