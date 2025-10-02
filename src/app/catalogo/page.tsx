"use client"

import { Suspense } from "react"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Package, ArrowLeft, Grid, List, Star, Check, AlertCircle, ShoppingCart, Eye, User, ChevronDown, Settings, LogOut, FileText, CreditCard, TrendingUp } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useCart } from "@/contexts/CartContext"
import { CartIcon } from "@/components/ui/cart-icon"
import { CartSidebar } from "@/components/ui/cart-sidebar"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Category {
  id: string
  name: string
  slug: string
  description: string
  productCount: number
}

interface Product {
  id: string
  name: string
  slug: string
  shortDescription: string
  sku: string
  basePrice: number
  wholesalePrice: number
  stock: number
  brand: string
  unit: string
  featured: boolean
  category: {
    name: string
    slug: string
  }
}

// Tipo para las opciones de ordenamiento
type SortByOption = 'name' | 'price-low' | 'price-high' | 'stock' | 'featured'

// Componente que contiene el contenido del catálogo - usa useSearchParams
function CatalogoContent() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const { addItem, canUseCart } = useCart()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<SortByOption>('featured')
  const [showUserMenu, setShowUserMenu] = useState(false)
  
  // Estados para el carrito
  const [addingToCart, setAddingToCart] = useState<string | null>(null)
  const [addedProducts, setAddedProducts] = useState<Set<string>>(new Set())
  const [cartMessage, setCartMessage] = useState<{type: 'success' | 'error', message: string} | null>(null)

  useEffect(() => {
    fetchCatalogData()
    
    // Leer categoría desde URL
    const categoriaFromUrl = searchParams.get('categoria')
    if (categoriaFromUrl) {
      setSelectedCategory(categoriaFromUrl)
    }
  }, [searchParams])

  const fetchCatalogData = async () => {
    try {
      const [categoriesRes, productsRes] = await Promise.all([
        fetch("/api/catalog/categories"),
        fetch("/api/catalog/products")
      ])
      
      const categoriesData = await categoriesRes.json()
      const productsData = await productsRes.json()
      
      setCategories(categoriesData.categories || [])
      setProducts(productsData.products || [])
    } catch (error) {
      console.error("Error fetching catalog:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async (product: Product, quantity: number = 1) => {
    if (!canUseCart) return

    setAddingToCart(product.id)
    
    try {
      // Agregar await aquí para esperar la Promise
      const success = await addItem(product, quantity)
      
      if (success) {
        setAddedProducts(prev => new Set([...prev, product.id]))
        setCartMessage({
          type: 'success',
          message: `${product.name} agregado al carrito`
        })
        
        setTimeout(() => {
          setCartMessage(null)
          setAddedProducts(prev => {
            const newSet = new Set(prev)
            newSet.delete(product.id)
            return newSet
          })
        }, 3000)
      } else {
        setCartMessage({
          type: 'error',
          message: 'No hay suficiente stock disponible'
        })
        setTimeout(() => setCartMessage(null), 3000)
      }
    } catch (error) {
      setCartMessage({
        type: 'error',
        message: 'Error al agregar el producto'
      })
      setTimeout(() => setCartMessage(null), 3000)
    } finally {
      setAddingToCart(null)
    }
  }

  // Filtrar y ordenar productos
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category.slug === selectedCategory
    return matchesSearch && matchesCategory
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'price-low':
        return (a.wholesalePrice || a.basePrice) - (b.wholesalePrice || b.basePrice)
      case 'price-high':
        return (b.wholesalePrice || b.basePrice) - (a.wholesalePrice || a.basePrice)
      case 'stock':
        return b.stock - a.stock
      case 'featured':
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
    }
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  const getPrice = (product: Product) => {
    if (!session?.user.validated) return null
    
    if (session.user.type === "EMPRESA" && product.wholesalePrice) {
      return product.wholesalePrice
    }
    
    return product.basePrice
  }

  const canViewPrices = session?.user.validated

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full blur opacity-75 animate-pulse"></div>
            <div className="relative bg-white rounded-full p-6 shadow-2xl">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600 mx-auto"></div>
            </div>
          </div>
          <p className="text-gray-600 mt-6 text-lg font-medium">Cargando catálogo...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Premium */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="flex items-center hover:bg-emerald-50 text-emerald-700 transition-all duration-300">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-200" />
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg">
                  <Package className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 text-lg">Catálogo de Productos</span>
              </div>
            </div>

            <div className="absolute left-1/2 transform -translate-x-1/2">
              <Link href="/dashboard">
                <div className="relative group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  <Image
                    src="/images/logo-ecofor.png"
                    alt="ECOFOR Market"
                    width={140}
                    height={60}
                    priority
                    className="relative hover:opacity-90 transition-opacity"
                  />
                </div>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              {/* Menú de Usuario */}
              {session ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 hover:bg-gray-50 rounded-xl px-4 py-3 transition-all duration-300"
                  >
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                        <User className="h-5 w-5 text-white" />
                      </div>
                      {session.user.validated && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                          <Check className="h-2 w-2 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-bold text-gray-900 truncate max-w-24">
                        {session.user.name}
                      </p>
                      <p className="text-xs text-emerald-600 font-medium">
                        {session.user.type === "EMPRESA" ? "Empresa" : "Personal"}
                      </p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown */}
                  {showUserMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setShowUserMenu(false)}
                      />
                      
                      <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 py-3 z-20">
                        {/* Header del menú */}
                        <div className="px-4 py-4 border-b border-gray-100">
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                                <User className="h-6 w-6 text-white" />
                              </div>
                              {session.user.validated && (
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                  <Check className="h-3 w-3 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-900 truncate">
                                {session.user.name}
                              </p>
                              <p className="text-sm text-gray-600 truncate">
                                {session.user.email}
                              </p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Badge className={`text-xs ${
                                  session.user.type === "EMPRESA" 
                                    ? "bg-blue-100 text-blue-700" 
                                    : "bg-green-100 text-green-700"
                                }`}>
                                  {session.user.type === "EMPRESA" ? "Empresa" : "Personal"}
                                </Badge>
                                <Badge className={`text-xs ${
                                  session.user.validated 
                                    ? "bg-green-100 text-green-700" 
                                    : "bg-orange-100 text-orange-700"
                                }`}>
                                  {session.user.validated ? "Verificado" : "Pendiente"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Opciones del menú */}
                        <div className="py-2">
                          <Link href="/perfil" className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group">
                            <User className="h-4 w-4 mr-3 text-gray-400 group-hover:text-emerald-600" />
                            <span className="font-medium">Mi Perfil</span>
                          </Link>
                          
                          <Link href="/pedidos" className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group">
                            <FileText className="h-4 w-4 mr-3 text-gray-400 group-hover:text-emerald-600" />
                            <span className="font-medium">{session.user.type === "EMPRESA" ? "Mis Órdenes" : "Mis Pedidos"}</span>
                          </Link>

                          {session.user.type === "EMPRESA" && (
                            <Link href="/cotizaciones" className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group">
                              <CreditCard className="h-4 w-4 mr-3 text-gray-400 group-hover:text-emerald-600" />
                              <span className="font-medium">Cotizaciones</span>
                            </Link>
                          )}

                          <Link href="/configuracion" className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group">
                            <Settings className="h-4 w-4 mr-3 text-gray-400 group-hover:text-emerald-600" />
                            <span className="font-medium">Configuración</span>
                          </Link>
                        </div>

                        {/* Cerrar sesión */}
                        <div className="border-t border-gray-100 pt-2">
                          <button
                            onClick={async () => {
                              try {
                                await fetch("/api/auth/logout", { method: "POST" })
                              } catch (error) {
                                console.error("Error logging out:", error)
                              }
                              const { signOut } = await import("next-auth/react")
                              signOut({ callbackUrl: "/auth/login" })
                            }}
                            className="flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left group"
                          >
                            <LogOut className="h-4 w-4 mr-3 text-red-500" />
                            <span className="font-medium">Cerrar Sesión</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link href="/auth/login">
                    <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 font-medium">
                      Iniciar Sesión
                    </Button>
                  </Link>
                  <Link href="/auth/registro">
                    <Button size="sm" className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium shadow-lg">
                      Registrarse
                    </Button>
                  </Link>
                </div>
              )}

              <CartIcon />
            </div>
          </div>
        </div>
      </header>

      {/* Mensaje de estado del carrito */}
      {cartMessage && (
        <div className="fixed top-24 right-4 z-50">
          <Alert className={`${
            cartMessage.type === 'success' 
              ? 'border-emerald-300 bg-emerald-50' 
              : 'border-red-300 bg-red-50'
          } shadow-xl border-2 rounded-xl`}>
            {cartMessage.type === 'success' ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={`font-medium ${
              cartMessage.type === 'success' ? 'text-emerald-800' : 'text-red-800'
            }`}>
              {cartMessage.message}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/catalogo.avif"
            alt="Productos ECOFOR"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 via-emerald-800/80 to-emerald-900/90"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
              <span className="block text-white">Catálogo de</span>
              <span className="block bg-gradient-to-r from-emerald-300 to-emerald-200 bg-clip-text text-transparent">
                Productos
              </span>
            </h1>
            <p className="text-2xl text-emerald-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Encuentra los mejores productos de aseo, papelería y EPP para tu empresa o institución
            </p>
            <div className="flex items-center justify-center space-x-8 text-emerald-200">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span>+500 productos</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span>Precios especiales</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span>Stock en tiempo real</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panel de Filtros */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-8">
          
          {/* Barra de búsqueda */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Buscar por nombre, código, marca o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 h-12 border-2 border-gray-200 focus:border-emerald-500 rounded-xl shadow-sm font-medium"
            />
          </div>

          {/* Filtros y controles */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
            
            {/* Categorías */}
            <div className="flex flex-wrap gap-3">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                onClick={() => setSelectedCategory(null)}
                className={`${selectedCategory === null 
                  ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white" 
                  : "hover:bg-emerald-50 hover:text-emerald-700"
                } transition-all duration-300 rounded-xl font-medium`}
              >
                <Package className="h-4 w-4 mr-2" />
                Todas <Badge variant="secondary" className="ml-2">{products.length}</Badge>
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.slug ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.slug)}
                  className={`${selectedCategory === category.slug 
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white" 
                    : "hover:bg-emerald-50 hover:text-emerald-700"
                  } transition-all duration-300 rounded-xl font-medium`}
                >
                  {category.name} <Badge variant="secondary" className="ml-2">{category.productCount}</Badge>
                </Button>
              ))}
            </div>

            {/* Controles */}
            <div className="flex items-center space-x-4">
              
              {/* Ordenamiento */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortByOption)}
                  className="border-2 border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white font-medium shadow-sm"
                >
                  <option value="featured">Destacados</option>
                  <option value="name">Nombre A-Z</option>
                  <option value="price-low">Precio menor</option>
                  <option value="price-high">Precio mayor</option>
                  <option value="stock">Mayor stock</option>
                </select>
              </div>

              <div className="h-6 w-px bg-gray-200" />

              {/* Vista */}
              <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                <Button
                  variant={viewMode === 'grid' ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={`${viewMode === 'grid' 
                    ? 'bg-emerald-500 text-white' 
                    : 'hover:bg-gray-50'
                  } rounded-none border-0`}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`${viewMode === 'list' 
                    ? 'bg-emerald-500 text-white' 
                    : 'hover:bg-gray-50'
                  } rounded-none border-0`}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Productos */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1 max-w-4xl mx-auto'
        }`}>
          {filteredProducts.map((product) => {
            const price = getPrice(product)
            const isAdding = addingToCart === product.id
            const wasAdded = addedProducts.has(product.id)
            
            return (
              <Card 
                key={product.id} 
                className={`group hover:shadow-2xl transition-all duration-500 border-0 shadow-md hover:-translate-y-1 bg-white overflow-hidden relative ${
                  viewMode === 'list' ? 'flex flex-row' : ''
                }`}
              >
                {/* Efecto hover sutil */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/0 to-emerald-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {viewMode === 'grid' ? (
                  // Vista Grid Mejorada
                  <>
                    <CardHeader className="pb-3 relative z-10">
                      {/* Header con badges */}
                      <div className="flex justify-between items-start mb-4">
                        <Badge variant="secondary" className="text-xs font-medium bg-gray-100 text-gray-700 border-0">
                          {product.category.name}
                        </Badge>
                        <div className="flex flex-col space-y-1">
                          {product.featured && (
                            <Badge className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold shadow-sm">
                              <Star className="h-3 w-3 mr-1 fill-current" />
                              Destacado
                            </Badge>
                          )}
                          {product.stock <= 5 && product.stock > 0 && (
                            <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Últimas
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <CardTitle className="text-lg leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors duration-300 font-bold mb-2">
                        {product.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-sm text-gray-600 leading-relaxed">
                        {product.shortDescription}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="pt-0 relative z-10">
                      <div className="space-y-4">
                        {/* Información técnica mejorada */}
                        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-xs text-gray-500 font-medium block">Código</span>
                              <span className="font-mono text-sm font-bold text-gray-900">{product.sku}</span>
                            </div>
                            {product.brand && (
                              <div className="text-right">
                                <span className="text-xs text-gray-500 font-medium block">Marca</span>
                                <span className="text-sm font-bold text-gray-900">{product.brand}</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Stock mejorado */}
                          {canViewPrices && (
                            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                              <span className="text-xs text-gray-500 font-medium">Stock disponible</span>
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  product.stock > 10 ? "bg-green-500" : 
                                  product.stock > 0 ? "bg-amber-500" : "bg-red-500"
                                }`}></div>
                                <span className={`text-sm font-bold ${
                                  product.stock > 10 ? "text-green-600" : 
                                  product.stock > 0 ? "text-amber-600" : "text-red-600"
                                }`}>
                                  {product.stock} {product.unit}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Precio premium mejorado */}
                        {canViewPrices && price ? (
                          <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-xl p-4 border border-emerald-200">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-xs text-emerald-700 font-medium">Precio</span>
                                <div className="text-2xl font-black text-emerald-600 leading-tight">
                                  {formatPrice(price)}
                                </div>
                                <span className="text-xs text-emerald-600">por {product.unit}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-gray-100 rounded-xl p-4 border-2 border-dashed border-gray-300">
                            <div className="text-center">
                              <Eye className="h-5 w-5 mx-auto mb-2 text-gray-400" />
                              <p className="text-xs text-gray-600 font-medium">
                                Inicia sesión para ver precios
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {/* Botón mejorado */}
                        <Button 
                          className={`w-full transition-all duration-300 h-11 font-bold rounded-xl shadow-lg ${
                            wasAdded 
                              ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transform scale-[1.02]' 
                              : canViewPrices && product.stock === 0
                              ? 'bg-gray-400 cursor-not-allowed'
                              : 'bg-gradient-to-r from-gray-800 to-gray-900 hover:from-emerald-500 hover:to-emerald-600 group-hover:from-emerald-500 group-hover:to-emerald-600'
                          }`}
                          disabled={!canViewPrices || (canViewPrices && product.stock === 0) || isAdding}
                          onClick={() => handleAddToCart(product)}
                        >
                          {isAdding ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                              Agregando...
                            </>
                          ) : wasAdded ? (
                            <>
                              <Check className="h-4 w-4 mr-2" />
                              Agregado al carrito
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-4 w-4 mr-2" />
                              {canViewPrices && product.stock === 0 ? "Producto Agotado" : 
                               canViewPrices ? "Agregar al Carrito" : "Inicia Sesión"}
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </>
                ) : (
                  // Vista Lista Mejorada
                  <div className="flex w-full p-6 relative z-10">
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <Badge variant="secondary" className="text-xs font-medium bg-gray-100 text-gray-700">
                            {product.category.name}
                          </Badge>
                          {product.featured && (
                            <Badge className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold">
                              <Star className="h-3 w-3 mr-1 fill-current" />
                              Destacado
                            </Badge>
                          )}
                        </div>
                        {canViewPrices && price && (
                          <div className="text-right">
                            <div className="text-3xl font-black text-emerald-600">
                              {formatPrice(price)}
                            </div>
                            <div className="text-xs text-emerald-600">por {product.unit}</div>
                          </div>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-bold mb-2 text-gray-900 hover:text-emerald-700 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-gray-600 mb-4 leading-relaxed text-sm">{product.shortDescription}</p>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex space-x-4 text-sm">
                          <span className="bg-gray-50 px-3 py-2 rounded-lg font-medium">
                            <span className="text-gray-500">Código:</span> <span className="font-mono font-bold">{product.sku}</span>
                          </span>
                          {product.brand && (
                            <span className="bg-gray-50 px-3 py-2 rounded-lg font-medium">
                              <span className="text-gray-500">Marca:</span> <span className="font-bold">{product.brand}</span>
                            </span>
                          )}
                          {canViewPrices && (
                            <span className={`px-3 py-2 rounded-lg font-medium ${
                              product.stock > 10 
                                ? "bg-green-50 text-green-700" 
                                : product.stock > 0 
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                            }`}>
                              <span className="text-gray-500">Stock:</span> <span className="font-bold">{product.stock} {product.unit}</span>
                            </span>
                          )}
                        </div>
                        
                        <Button 
                          className={`${
                            wasAdded 
                              ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' 
                              : canViewPrices && product.stock === 0
                              ? 'bg-gray-400 cursor-not-allowed'
                              : 'bg-gradient-to-r from-gray-800 to-gray-900 hover:from-emerald-500 hover:to-emerald-600'
                          } h-10 px-6 font-bold rounded-xl transition-all duration-300 shadow-lg`}
                          disabled={!canViewPrices || (canViewPrices && product.stock === 0) || isAdding}
                          onClick={() => handleAddToCart(product)}
                        >
                          {isAdding ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                          ) : wasAdded ? (
                            <Check className="h-4 w-4 mr-2" />
                          ) : (
                            <ShoppingCart className="h-4 w-4 mr-2" />
                          )}
                          {canViewPrices && product.stock === 0 ? "Agotado" : 
                           canViewPrices ? (wasAdded ? "Agregado" : "Agregar") : "Login"}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>

        {/* Estado Vacío */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="h-16 w-16 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              No encontramos productos
            </h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Intenta ajustar los filtros de búsqueda o selecciona una categoría diferente
            </p>
            <div className="flex justify-center space-x-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("")
                  setSelectedCategory(null)
                }}
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                Limpiar filtros
              </Button>
              <Button 
                onClick={() => setSearchTerm("")}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              >
                Ver todos los productos
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Carrito Sidebar */}
      <CartSidebar />
    </div>
  )
}

// Componente de loading para Suspense
function CatalogoLoading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full blur opacity-75 animate-pulse"></div>
          <div className="relative bg-white rounded-full p-6 shadow-2xl">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600 mx-auto"></div>
          </div>
        </div>
        <p className="text-gray-600 mt-6 text-lg font-medium">Cargando catálogo...</p>
      </div>
    </div>
  )
}

// Componente principal exportado con Suspense
export default function CatalogoPage() {
  return (
    <Suspense fallback={<CatalogoLoading />}>
      <CatalogoContent />
    </Suspense>
  )
}