"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserTypeSelector } from "@/components/auth/user-type-selector"
import { RegisterNaturalForm } from "@/components/auth/register-natural-form"
import { RegisterEmpresaForm } from "@/components/auth/register-empresa-form"
import { User, Building2, ShoppingCart, TrendingUp, Shield, CheckCircle, ArrowLeft, Users, Award } from "lucide-react"

export default function RegisterPage() {
  const [selectedType, setSelectedType] = useState<"NATURAL" | "EMPRESA" | null>(null)

  const handleBack = () => {
    setSelectedType(null)
  }

  if (!selectedType) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden">
        {/* Background decorative elements - Matching login */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full blur-xl"></div>
          <div className="absolute top-40 right-32 w-24 h-24 bg-teal-200 rounded-full blur-lg"></div>
          <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-green-100 rounded-full blur-2xl"></div>
          <div className="absolute bottom-20 right-20 w-28 h-28 bg-emerald-100 rounded-full blur-xl"></div>
        </div>

        {/* Grid pattern overlay - Matching login */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='none' fill-rule='evenodd'%3e%3cg fill='%23059669' fill-opacity='0.4'%3e%3ccircle cx='30' cy='30' r='1.5'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e")`,
          }}></div>
        </div>

        <div className="relative z-10 min-h-screen">
          {/* Header con logo */}
          <header className="px-4 pt-6 pb-4">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
              <Link href="/auth/login" className="text-gray-600 hover:text-emerald-700 transition-colors">
                <Button variant="ghost" size="sm" className="flex items-center hover:bg-emerald-50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al Login
                </Button>
              </Link>
              <div className="absolute left-1/2 transform -translate-x-1/2">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-white rounded-xl shadow-lg transform rotate-1"></div>
                  <div className="relative bg-white rounded-xl p-4 shadow-xl">
                    <Image
                      src="/images/logo-ecofor.png"
                      alt="ECOFOR Market"
                      width={160}
                      height={65}
                      priority
                      className="hover:opacity-90 transition-opacity"
                    />
                  </div>
                </div>
              </div>
              <div className="w-24"></div>
            </div>
          </header>

          {/* Hero Section */}
          <div className="px-4 pt-8 pb-12">
            <div className="max-w-4xl mx-auto text-center">
              <div className="backdrop-blur-sm bg-white/80 rounded-3xl shadow-2xl border-0 p-8 mb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  Únete a 
                  <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"> ECOFOR</span>
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                  Accede a los mejores productos de aseo, papelería y EPP con precios exclusivos para tu negocio
                </p>
                
                {/* Estadísticas o beneficios */}
                <div className="flex flex-wrap justify-center gap-6 text-sm">
                  <div className="flex items-center space-x-2 text-emerald-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Más de 1000+ productos</span>
                  </div>
                  <div className="flex items-center space-x-2 text-emerald-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Despacho gratuito</span>
                  </div>
                  <div className="flex items-center space-x-2 text-emerald-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Precios mayoristas</span>
                  </div>
                </div>
              </div>

              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Selecciona el tipo de cuenta que necesitas
              </h2>
              <p className="text-gray-600 mb-12 max-w-lg mx-auto text-lg">
                Elige la opción que mejor se adapte a tus necesidades de compra
              </p>
            </div>
          </div>

          {/* Selector de tipo mejorado */}
          <div className="px-4 pb-16">
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Persona Natural */}
                <Card className="group relative overflow-hidden border-0 backdrop-blur-sm bg-white/80 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full -translate-y-16 translate-x-16 opacity-50"></div>
                  
                  <CardHeader className="relative z-10 text-center pt-8 pb-6">
                    <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover:shadow-2xl transition-all transform group-hover:scale-110">
                      <User className="w-10 h-10 text-white" />
                    </div>
                    
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                      Persona Natural
                    </CardTitle>
                    <CardDescription className="text-lg text-gray-600">
                      Compras ocasionales para el hogar
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="relative z-10 px-8 pb-8">
                    <div className="space-y-4 mb-8">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">Registro rápido y sencillo</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">Validación en 30 minutos</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">Acceso a catálogo completo</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">Descuentos por volumen</span>
                      </div>
                    </div>

                    <div className="text-center mb-6">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 px-4 py-2">
                        <Users className="h-4 w-4 mr-2" />
                        Ideal para hogares y pequeñas oficinas
                      </Badge>
                    </div>

                    <Button 
                      onClick={() => setSelectedType("NATURAL")}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
                      size="lg"
                    >
                      Continuar como Persona Natural
                    </Button>
                  </CardContent>
                </Card>

                {/* Empresa */}
                <Card className="group relative overflow-hidden border-0 backdrop-blur-sm bg-white/80 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-100 to-teal-200 rounded-full -translate-y-16 translate-x-16 opacity-50"></div>
                  
                  <CardHeader className="relative z-10 text-center pt-8 pb-6">
                    <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover:shadow-2xl transition-all transform group-hover:scale-110">
                      <Building2 className="w-10 h-10 text-white" />
                    </div>
                    
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                      Empresa / Institución
                    </CardTitle>
                    <CardDescription className="text-lg text-gray-600">
                      Compras frecuentes con precios mayoristas
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="relative z-10 px-8 pb-8">
                    <div className="space-y-4 mb-8">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className="text-gray-700">Precios mayoristas exclusivos</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className="text-gray-700">Facturación empresarial</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className="text-gray-700">Atención personalizada</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className="text-gray-700">Cotizaciones y crédito</span>
                      </div>
                    </div>

                    <div className="text-center mb-6">
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 px-4 py-2">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Hasta 20% de descuento
                      </Badge>
                    </div>

                    <Button 
                      onClick={() => setSelectedType("EMPRESA")}
                      className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
                      size="lg"
                    >
                      Continuar como Empresa
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Información adicional */}
              <div className="mt-16 text-center">
                <div className="backdrop-blur-sm bg-white/80 rounded-2xl shadow-xl border-0 p-8 max-w-2xl mx-auto">
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Shield className="h-6 w-6 text-emerald-600" />
                    <span className="font-semibold text-gray-900 text-lg">Proceso de Verificación</span>
                  </div>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Todas las cuentas son verificadas manualmente por nuestro equipo para garantizar la seguridad 
                    y ofrecer la mejor experiencia de compra. Las personas naturales son validadas en 30 minutos, 
                    mientras que las empresas pueden tomar hasta 24 horas.
                  </p>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-gray-500">
                      ¿Ya tienes una cuenta? 
                      <Link href="/auth/login" className="text-emerald-600 hover:text-emerald-700 font-semibold ml-1">
                        Inicia sesión aquí
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden">
      {/* Background decorative elements - Matching login */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full blur-xl"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-teal-200 rounded-full blur-lg"></div>
        <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-green-100 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 right-20 w-28 h-28 bg-emerald-100 rounded-full blur-xl"></div>
      </div>

      {/* Grid pattern overlay - Matching login */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='none' fill-rule='evenodd'%3e%3cg fill='%23059669' fill-opacity='0.4'%3e%3ccircle cx='30' cy='30' r='1.5'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e")`,
        }}></div>
      </div>

      <div className="relative z-10 px-4 py-8">
        {selectedType === "NATURAL" && <RegisterNaturalForm onBack={handleBack} />}
        {selectedType === "EMPRESA" && <RegisterEmpresaForm onBack={handleBack} />}
      </div>
    </div>
  )
}