import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  ArrowRight, 
  Building, 
  Package, 
  CheckCircle, 
  Truck, 
  Shield, 
  Clock, 
  Users, 
  Phone, 
  Mail, 
  MapPin,
  Star,
  Award,
  Zap,
  TrendingUp,
  Eye,
  Lock
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Premium */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                <Image
                  src="/images/logo-ecofor.png"
                  alt="ECOFOR Market"
                  width={160}
                  height={75}
                  priority
                  className="relative transform group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button 
                  variant="ghost" 
                  className="text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-all duration-300 font-medium"
                >
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/auth/registro">
                <Button className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 font-semibold px-6">
                  Registrarse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section Premium */}
      <main className="relative">
        <div className="relative text-white overflow-hidden min-h-[90vh] flex items-center">
          {/* Imagen de fondo con efectos avanzados */}
          <div className="absolute inset-0">
            <Image
              src="/images/ecofor.png"
              alt="ECOFOR - Insumos de aseo"
              fill
              className="object-cover scale-110 transition-transform duration-700"
              priority
            />
            {/* Gradientes sofisticados multicapa */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 via-gray-900/80 to-emerald-800/95"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/60 via-transparent to-gray-900/60"></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
              
              {/* Contenido Principal */}
              <div className="lg:col-span-8 space-y-10">
                
                {/* Headline principal */}
                <div className="space-y-6">
                  <h1 className="text-5xl md:text-7xl font-black leading-tight">
                    <span className="block text-white mb-2">Insumos de aseo</span>
                    <span className="block bg-gradient-to-r from-emerald-300 via-emerald-200 to-emerald-300 bg-clip-text text-transparent">
                      empresariales
                    </span>
                    <span className="block text-white/90 text-4xl md:text-5xl font-bold mt-4">
                      de alto calibre
                    </span>
                  </h1>
                  
                  <p className="text-2xl md:text-3xl text-emerald-100 font-light max-w-3xl leading-relaxed">
                    Precios mayoristas exclusivos - Entrega garantizada - +15 años de excelencia
                  </p>
                </div>
                
                {/* Features destacados */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-emerald-400/20 rounded-xl flex items-center justify-center">
                        <Shield className="h-5 w-5 text-emerald-300" />
                      </div>
                      <h3 className="font-bold text-white">Solo Empresas</h3>
                    </div>
                    <p className="text-white/80 text-sm">Facturación empresarial exclusiva</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-yellow-400/20 rounded-xl flex items-center justify-center">
                        <Zap className="h-5 w-5 text-yellow-300" />
                      </div>
                      <h3 className="font-bold text-white">Validación Rápida</h3>
                    </div>
                    <p className="text-white/80 text-sm">Proceso en menos de 30 minutos</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-blue-400/20 rounded-xl flex items-center justify-center">
                        <Truck className="h-5 w-5 text-blue-300" />
                      </div>
                      <h3 className="font-bold text-white">Entrega Regional</h3>
                    </div>
                    <p className="text-white/80 text-sm">Cobertura completa Bío-Bío</p>
                  </div>
                </div>
                
                {/* CTAs principales */}
                <div className="flex flex-col sm:flex-row gap-6 pt-6">
                  <Link href="/catalogo">
                    <Button 
                      size="lg" 
                      className="bg-white text-emerald-700 hover:bg-emerald-50 hover:scale-110 transition-all duration-500 font-bold px-12 py-6 text-xl shadow-2xl border-2 border-white hover:shadow-3xl group"
                    >
                      <Eye className="mr-4 h-6 w-6 group-hover:animate-pulse" />
                      Explorar Catálogo
                      <ArrowRight className="ml-4 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link href="/auth/registro">
                    <Button 
                      size="lg" 
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700 hover:scale-110 transition-all duration-500 font-bold px-12 py-6 text-xl shadow-2xl border-2 border-emerald-400 hover:shadow-3xl group"
                    >
                      <Building className="mr-4 h-6 w-6 group-hover:animate-bounce" />
                      Acceso Empresarial
                    </Button>
                  </Link>
                </div>
              </div>
              
              {/* Panel lateral de acceso */}
              <div className="lg:col-span-4">
                <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-all duration-500">
                  <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto shadow-2xl">
                      <Lock className="h-10 w-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-3">
                        Acceso Exclusivo a Precios
                      </h3>
                      <p className="text-white/90 text-lg leading-relaxed">
                        Para ver precios mayoristas necesitas registrarte y ser validado por nuestro equipo especializado.
                      </p>
                    </div>
                    <div className="bg-emerald-500/20 rounded-2xl p-4 border border-emerald-400/30">
                      <p className="text-emerald-200 font-semibold text-lg">
                        Proceso 100% gratuito y rápido
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Categorías Premium */}
        <section className="py-28 bg-gradient-to-br from-gray-50 via-white to-gray-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-72 h-72 bg-emerald-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse delay-700"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
                Nuestras <span className="bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">Categorías</span>
              </h2>
              <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Cuatro familias de productos diseñadas para satisfacer cada necesidad empresarial con los más altos estándares de calidad
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg hover:-translate-y-4 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-all duration-500 shadow-xl">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors">
                    Papelería Institucional
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Productos de oficina premium y papelería especializada para empresas e instituciones
                  </p>
                  <Link href="/catalogo?categoria=papeleria">
                    <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                      Ver Productos
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg hover:-translate-y-4 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-all duration-500 shadow-xl">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-emerald-600 transition-colors">
                    Productos Químicos
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Químicos especializados de grado industrial para limpieza y desinfección profesional
                  </p>
                  <Link href="/catalogo?categoria=quimicos">
                    <Button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                      Ver Productos
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg hover:-translate-y-4 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-all duration-500 shadow-xl">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-purple-600 transition-colors">
                    Artículos de Limpieza
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Herramientas y accesorios profesionales para limpieza empresarial de alto rendimiento
                  </p>
                  <Link href="/catalogo?categoria=limpieza">
                    <Button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                      Ver Productos
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg hover:-translate-y-4 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-all duration-500 shadow-xl">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-orange-600 transition-colors">
                    EPP Horeca
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Elementos de protección personal certificados para hoteles, restaurantes y cafeterías
                  </p>
                  <Link href="/catalogo?categoria=epp-horeca">
                    <Button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                      Ver Productos
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Sección de Productos Destacados */}
        <section className="py-28 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-transparent to-blue-900/20"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
                <span className="block text-white">Productos</span>
                <span className="block bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Destacados</span>
              </h2>
              <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Una selección exclusiva de nuestros productos más solicitados por empresas líderes en la región
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:-translate-y-2">
                <div className="relative overflow-hidden">
                  <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center relative">
                    <Package className="h-20 w-20 text-blue-600 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      Destacado
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                      Papelería Premium
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Papel Bond A4 Premium 75g
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    Resma de papel bond A4 de 75 gramos, calidad superior para impresiones profesionales
                  </p>
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                    <span className="font-medium">Código: PAP-001</span>
                    <span className="font-medium">Marca: Champion</span>
                  </div>
                  <Button className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-not-allowed font-semibold py-3" disabled>
                    <Lock className="mr-2 h-4 w-4" />
                    Inicia sesión para ver precio
                  </Button>
                </div>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:-translate-y-2">
                <div className="relative overflow-hidden">
                  <div className="aspect-square bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center relative">
                    <Package className="h-20 w-20 text-emerald-600 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      Destacado
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                      Químicos Profesionales
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Desinfectante Multiuso Industrial
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    Desinfectante de amplio espectro, elimina 99.9% de bacterias y virus certificado
                  </p>
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                    <span className="font-medium">Código: QUI-001</span>
                    <span className="font-medium">Marca: Clorox Pro</span>
                  </div>
                  <Button className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-not-allowed font-semibold py-3" disabled>
                    <Lock className="mr-2 h-4 w-4" />
                    Inicia sesión para ver precio
                  </Button>
                </div>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:-translate-y-2">
                <div className="relative overflow-hidden">
                  <div className="aspect-square bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center relative">
                    <Package className="h-20 w-20 text-purple-600 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      Destacado
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                      Limpieza Profesional
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Paño Microfibra Premium Pack x10
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    Paños de microfibra de alta absorción, tecnología avanzada para limpieza sin químicos
                  </p>
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                    <span className="font-medium">Código: LIM-002</span>
                    <span className="font-medium">Marca: 3M Scotch-Brite</span>
                  </div>
                  <Button className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-not-allowed font-semibold py-3" disabled>
                    <Lock className="mr-2 h-4 w-4" />
                    Inicia sesión para ver precio
                  </Button>
                </div>
              </Card>

              <Card className="group hover:shadow-2xl transition-all duration-500 border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:-translate-y-2">
                <div className="relative overflow-hidden">
                  <div className="aspect-square bg-gradient-to-br from-orange-100 to-orange-50 flex items-center justify-center relative">
                    <Package className="h-20 w-20 text-orange-600 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      Destacado
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
                      EPP Certificado
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Guantes Nitrilo Premium HD
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    Guantes de nitrilo resistentes certificados y libres de látex. Caja de 100 unidades
                  </p>
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                    <span className="font-medium">Código: EPP-001</span>
                    <span className="font-medium">Marca: Kimberly-Clark</span>
                  </div>
                  <Button className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-not-allowed font-semibold py-3" disabled>
                    <Lock className="mr-2 h-4 w-4" />
                    Inicia sesión para ver precio
                  </Button>
                </div>
              </Card>
            </div>

            <div className="text-center">
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Esta es solo una muestra. Nuestro catálogo completo incluye más de 1,000 productos especializados.
              </p>
              <Link href="/catalogo">
                <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold px-10 py-4 text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300">
                  <Eye className="mr-3 h-6 w-6" />
                  Explorar Catálogo Completo
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Sección de Propuesta de Valor Premium */}
        <section className="py-28 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100 to-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
                ¿Por qué elegir <span className="bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">ECOFOR</span>?
              </h2>
              <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Más de 15 años siendo la referencia en abastecimiento empresarial en la región del Bío-Bío
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-20">
              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <CheckCircle className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-emerald-600 transition-colors">
                  Solo Facturación Empresarial
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Trabajamos exclusivamente con facturas para empresas e instituciones. Sin boletas, sin complicaciones tributarias.
                </p>
              </div>

              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <Package className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-blue-600 transition-colors">
                  Precios Mayoristas Exclusivos
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Accede a precios especiales para empresas con descuentos progresivos por volumen y listas diferenciadas.
                </p>
              </div>

              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <Clock className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-purple-600 transition-colors">
                  Validación Ultra Rápida
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Tu cuenta será validada en máximo 30 minutos para personas naturales y 24 horas para empresas.
                </p>
              </div>

              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <Truck className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-orange-600 transition-colors">
                  Entrega Premium Garantizada
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Despacho gratuito en Gran Concepción sobre $35.000 netos. Rutas establecidas a otras ciudades.
                </p>
              </div>

              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <Users className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-red-600 transition-colors">
                  Atención VIP Personalizada
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Para empresas grandes ofrecemos atención directa con vendedores especializados y asesoría técnica.
                </p>
              </div>

              <div className="text-center group hover:scale-105 transition-all duration-500">
                <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                  <Shield className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 group-hover:text-yellow-600 transition-colors">
                  +15 Años de Excelencia
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Abastecemos hoteles, puertos, jardines infantiles y empresas de todo tipo con productos certificados.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Final Premium */}
        <section className="py-28 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-700/10 via-transparent to-emerald-700/10"></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="relative h-96 lg:h-[600px] group">
                <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-3xl opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-500"></div>
                <Image
                  src="/images/elite.jpg"
                  alt="ECOFOR Elite - Distribuidora oficial"
                  fill
                  className="relative object-contain object-center rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-700"
                  quality={95}
                  sizes="50vw"
                  priority
                />
              </div>
              
              <div className="text-center lg:text-left space-y-10">
                <div>
                  <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
                    <span className="block text-white">¿Listo para acceder a</span>
                    <span className="block bg-gradient-to-r from-emerald-300 to-emerald-200 bg-clip-text text-transparent">
                      precios mayoristas?
                    </span>
                  </h2>
                  <p className="text-xl text-emerald-100 leading-relaxed max-w-2xl">
                    Únete a más de 500 empresas líderes que confían en ECOFOR para sus insumos profesionales. 
                    El registro es completamente gratuito y la validación toma menos de 30 minutos.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                  <Link href="/auth/registro">
                    <Button 
                      size="lg" 
                      className="bg-white text-emerald-700 hover:bg-emerald-50 hover:scale-110 transition-all duration-500 font-bold px-12 py-6 text-xl shadow-2xl border-2 border-white hover:shadow-3xl group"
                    >
                      <Building className="mr-4 h-6 w-6 group-hover:animate-bounce" />
                      Registrar mi Empresa
                    </Button>
                  </Link>
                  <Link href="/catalogo">
                    <Button 
                      size="lg" 
                      className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 hover:scale-110 transition-all duration-500 font-bold px-12 py-6 text-xl shadow-2xl border-2 border-emerald-500 hover:shadow-3xl group"
                    >
                      Explorar Catálogo
                      <ArrowRight className="ml-4 h-6 w-6 group-hover:translate-x-2 transition-transform" />
                    </Button>
                  </Link>
                </div>
                
                <div className="flex flex-wrap justify-center lg:justify-start gap-8 text-emerald-100">
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <CheckCircle className="h-5 w-5 text-emerald-300" />
                    </div>
                    <span className="font-semibold">Sin costo de registro</span>
                  </div>
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <Zap className="h-5 w-5 text-yellow-300" />
                    </div>
                    <span className="font-semibold">Validación en 30 min</span>
                  </div>
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <Eye className="h-5 w-5 text-blue-300" />
                    </div>
                    <span className="font-semibold">Acceso inmediato</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Premium */}
      <footer className="bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-transparent to-blue-900/20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div className="flex items-center group">
                <div className="relative">
                  <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  <Image
                    src="/images/logo-ecofor.png"
                    alt="ECOFOR Market"
                    width={140}
                    height={60}
                    className="relative brightness-0 invert group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <p className="text-gray-300 text-lg leading-relaxed max-w-md">
                Más de 15 años siendo líderes en abastecimiento empresarial en la región del Bío-Bío 
                con productos de aseo, papelería y EPP de la más alta calidad certificada.
              </p>
              <div className="flex items-center space-x-3 text-gray-300 group hover:text-emerald-400 transition-colors">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors">
                  <MapPin className="h-5 w-5 text-emerald-400" />
                </div>
                <span className="font-medium">Región del Bío-Bío, Chile</span>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white mb-8">Enlaces Principales</h3>
              <ul className="space-y-4">
                <li>
                  <Link href="/catalogo" className="text-gray-300 hover:text-emerald-400 transition-colors duration-300 flex items-center space-x-2 group">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span>Catálogo de Productos</span>
                  </Link>
                </li>
                <li>
                  <Link href="/auth/registro" className="text-gray-300 hover:text-emerald-400 transition-colors duration-300 flex items-center space-x-2 group">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span>Registro Empresarial</span>
                  </Link>
                </li>
                <li>
                  <Link href="/auth/login" className="text-gray-300 hover:text-emerald-400 transition-colors duration-300 flex items-center space-x-2 group">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span>Iniciar Sesión</span>
                  </Link>
                </li>
                <li>
                  <a href="#" className="text-gray-300 hover:text-emerald-400 transition-colors duration-300 flex items-center space-x-2 group">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span>Términos y Condiciones</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white mb-8">Contacto VIP</h3>
              <ul className="space-y-6">
                <li className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center mt-1 group-hover:bg-emerald-500/30 transition-colors">
                    <Phone className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-white font-semibold">+56 41 234 5678</div>
                    <div className="text-sm text-gray-400">Lunes a Viernes 8:00 - 18:00</div>
                  </div>
                </li>
                <li className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mt-1 group-hover:bg-blue-500/30 transition-colors">
                    <Mail className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-white font-semibold">ventas@ecofor.cl</div>
                    <div className="text-sm text-gray-400">Respuesta garantizada en 24 horas</div>
                  </div>
                </li>
              </ul>

              <div className="mt-8">
                <h4 className="font-bold text-emerald-400 mb-4 flex items-center">
                  <Truck className="h-4 w-4 mr-2" />
                  Cobertura de Entrega
                </h4>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></div>
                    Gran Concepción (entrega gratuita)
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                    Chillán, Los Ángeles, Temuco
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-purple-400 rounded-full mr-3"></div>
                    Nacional vía FedEx Express
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-16 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-gray-400 text-sm">
                © 2025 ECOFOR Market. Todos los derechos reservados.
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-400">
                <span className="flex items-center">
                  <Shield className="h-4 w-4 mr-2 text-emerald-400" />
                  RUT: 76.XXX.XXX-X
                </span>
                <span>Giro: Comercio al por mayor especializado</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}