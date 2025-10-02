const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function seedRealProducts() {
  try {
    console.log('📦 Creando productos reales del catálogo ECOFOR...')

    // Obtener las categorías creadas
    const categories = await prisma.category.findMany({
      orderBy: { order: 'asc' }
    })

    const [papeleria, quimicos, limpieza, eppHoreca] = categories

    const products = [
      // PAPELERÍA INSTITUCIONAL
      {
        name: 'Dispensador Evolution Higiénico Jumbo Blanco',
        slug: 'dispensador-evolution-higienico-jumbo-blanco',
        sku: 'DISP91509',
        shortDescription: 'Dispensador de papel higiénico jumbo para baños institucionales',
        description: 'Dispensador Evolution de papel higiénico formato jumbo, color blanco, ideal para instalaciones comerciales y oficinas.',
        basePrice: 28500,
        wholesalePrice: 24200,
        stock: 15,
        brand: 'Evolution',
        unit: 'unidad',
        featured: true,
        categoryId: papeleria.id,
        active: true
      },
      {
        name: 'Higiénico Elite PQ 4 X 500 MT',
        slug: 'higienico-elite-pq-4x500mt',
        sku: '52091',
        shortDescription: 'Papel higiénico Elite paquete 4 rollos x 500 metros',
        description: 'Papel higiénico de alta calidad Elite, presentación 4 rollos por paquete de 500 metros cada uno.',
        basePrice: 12800,
        wholesalePrice: 10900,
        stock: 45,
        brand: 'Elite',
        unit: 'paquete',
        featured: false,
        categoryId: papeleria.id,
        active: true
      },
      {
        name: 'Servilleta Restaurant Coctel 24 X 120',
        slug: 'servilleta-restaurant-coctel-24x120',
        sku: 'HI55024',
        shortDescription: 'Servilletas de coctel para restaurantes, 24 paquetes x 120 unidades',
        description: 'Servilletas desechables tipo coctel ideales para restaurantes y eventos, presentación 24 paquetes de 120 unidades.',
        basePrice: 18500,
        wholesalePrice: 15700,
        stock: 32,
        brand: 'Elite',
        unit: 'caja',
        featured: false,
        categoryId: papeleria.id,
        active: true
      },
      {
        name: 'Toalla Elite Autocorte PQ 2 X 250 MT',
        slug: 'toalla-elite-autocorte-2x250mt',
        sku: '40250',
        shortDescription: 'Toalla de papel autocorte Elite, 2 rollos x 250 metros',
        description: 'Toalla de papel con sistema de autocorte, presentación 2 rollos de 250 metros cada uno.',
        basePrice: 15200,
        wholesalePrice: 12900,
        stock: 28,
        brand: 'Elite',
        unit: 'paquete',
        featured: false,
        categoryId: papeleria.id,
        active: true
      },

      // PRODUCTOS QUÍMICOS
      {
        name: 'Air Apple Jack Manzana Canela',
        slug: 'air-apple-jack-manzana-canela',
        sku: 'AIR-001',
        shortDescription: 'Aromatizante ambiental aroma manzana canela',
        description: 'Aromatizante ambiental premium con fragancia de manzana y canela, ideal para espacios comerciales.',
        basePrice: 8900,
        wholesalePrice: 7600,
        stock: 25,
        brand: 'Air Fresh',
        unit: 'frasco',
        featured: true,
        categoryId: quimicos.id,
        active: true
      },
      {
        name: 'Desodorante Líquido Lavanda Arom 5LTS',
        slug: 'desodorante-liquido-lavanda-arom-5lts',
        sku: '1009118',
        shortDescription: 'Desodorante líquido con aroma a lavanda, bidón 5 litros',
        description: 'Desodorante líquido concentrado con fragancia de lavanda, presentación bidón de 5 litros para uso profesional.',
        basePrice: 24500,
        wholesalePrice: 20800,
        stock: 18,
        brand: 'Arom',
        unit: 'bidón',
        featured: false,
        categoryId: quimicos.id,
        active: true
      },
      {
        name: 'Cloro Concentrado Tradicional Impeke 5%',
        slug: 'cloro-concentrado-tradicional-impeke-5',
        sku: '3002888',
        shortDescription: 'Cloro concentrado al 5% para desinfección, 2 litros',
        description: 'Cloro líquido concentrado al 5% de uso tradicional, ideal para desinfección de superficies.',
        basePrice: 3200,
        wholesalePrice: 2700,
        stock: 62,
        brand: 'Impeke',
        unit: 'bidón',
        featured: true,
        categoryId: quimicos.id,
        active: true
      },
      {
        name: 'Alcohol Gel Virutex 1000ml',
        slug: 'alcohol-gel-virutex-1000ml',
        sku: '1003003',
        shortDescription: 'Alcohol gel antibacterial Virutex, envase 1000ml',
        description: 'Alcohol gel antibacterial para higiene de manos, fórmula con glicerina, envase de 1000ml.',
        basePrice: 4800,
        wholesalePrice: 4100,
        stock: 75,
        brand: 'Virutex',
        unit: 'frasco',
        featured: false,
        categoryId: quimicos.id,
        active: true
      },

      // ARTÍCULOS DE LIMPIEZA
      {
        name: 'Armaron 18 C/Mango Telescópico',
        slug: 'armazon-18-mango-telescopico',
        sku: 'GSMP-455-001',
        shortDescription: 'Armazón para trapeador de 18cm con mango telescópico',
        description: 'Armazón profesional de 18cm con sistema de mango telescópico ajustable, ideal para limpieza profesional.',
        basePrice: 12500,
        wholesalePrice: 10600,
        stock: 22,
        brand: 'Professional',
        unit: 'unidad',
        featured: false,
        categoryId: limpieza.id,
        active: true
      },
      {
        name: 'Escobillón Azul Clásico Virutex',
        slug: 'escobillon-azul-clasico-virutex',
        sku: '1101133',
        shortDescription: 'Escobillón azul clásico con cerdas resistentes',
        description: 'Escobillón de uso profesional con cerdas azules resistentes, mango ergonómico.',
        basePrice: 8200,
        wholesalePrice: 7000,
        stock: 35,
        brand: 'Virutex',
        unit: 'unidad',
        featured: true,
        categoryId: limpieza.id,
        active: true
      },
      {
        name: 'Mopa Húmeda Algodón 16oz',
        slug: 'mopa-humeda-algodon-16oz',
        sku: 'MOMOPA0030',
        shortDescription: 'Mopa húmeda de algodón 16 onzas para pisos',
        description: 'Mopa húmeda de algodón puro de 16 onzas, alta absorción para limpieza de pisos.',
        basePrice: 5500,
        wholesalePrice: 4700,
        stock: 48,
        brand: 'Premium',
        unit: 'unidad',
        featured: false,
        categoryId: limpieza.id,
        active: true
      },
      {
        name: 'Paño Microfibras 40x40cm',
        slug: 'pano-microfibras-40x40cm',
        sku: 'PA-CAS-001',
        shortDescription: 'Paño de microfibras multicolor 40x40cm',
        description: 'Paño de microfibras de alta calidad, 40x40cm, colores surtidos, ideal para limpieza sin químicos.',
        basePrice: 2800,
        wholesalePrice: 2400,
        stock: 125,
        brand: 'MicroClean',
        unit: 'unidad',
        featured: false,
        categoryId: limpieza.id,
        active: true
      },

      // EPP HORECA
      {
        name: 'Termómetro Corporal de Pared K3',
        slug: 'termometro-corporal-pared-k3',
        sku: '800-004-001',
        shortDescription: 'Termómetro infrarrojo sin contacto para pared modelo K3',
        description: 'Termómetro corporal infrarrojo de pared, sin contacto, pantalla digital, ideal para hoteles y restaurantes.',
        basePrice: 85000,
        wholesalePrice: 72200,
        stock: 8,
        brand: 'ThermoSafe',
        unit: 'unidad',
        featured: true,
        categoryId: eppHoreca.id,
        active: true
      },
      {
        name: 'Mascarilla KN95',
        slug: 'mascarilla-kn95',
        sku: 'MASC95',
        shortDescription: 'Mascarillas de protección KN95, caja 20 unidades',
        description: 'Mascarillas de protección respiratoria KN95, filtración 95%, caja de 20 unidades.',
        basePrice: 18500,
        wholesalePrice: 15700,
        stock: 42,
        brand: 'SafeMask',
        unit: 'caja',
        featured: true,
        categoryId: eppHoreca.id,
        active: true
      },
      {
        name: 'Guante Examen Nitrilo Azul',
        slug: 'guante-examen-nitrilo-azul',
        sku: '007-002',
        shortDescription: 'Guantes de examen de nitrilo azul, caja 100 unidades',
        description: 'Guantes desechables de nitrilo azul para examen, libres de látex, caja de 100 unidades.',
        basePrice: 22500,
        wholesalePrice: 19100,
        stock: 35,
        brand: 'NitriSafe',
        unit: 'caja',
        featured: false,
        categoryId: eppHoreca.id,
        active: true
      },
      {
        name: 'Mascarillas Elite Profesional 3 Pliegues 50 UN',
        slug: 'mascarillas-elite-profesional-3-pliegues-50un',
        sku: '98200',
        shortDescription: 'Mascarillas quirúrgicas Elite de 3 pliegues, caja 50 unidades',
        description: 'Mascarillas quirúrgicas desechables Elite con diseño de 3 pliegues, caja de 50 unidades.',
        basePrice: 8900,
        wholesalePrice: 7600,
        stock: 58,
        brand: 'Elite',
        unit: 'caja',
        featured: false,
        categoryId: eppHoreca.id,
        active: true
      }
    ]

    // Crear productos uno por uno
    for (const productData of products) {
      const product = await prisma.product.create({
        data: productData
      })
      console.log(`✅ Producto creado: ${product.name} (${product.sku})`)
    }

    console.log('🎉 Productos reales del catálogo ECOFOR creados correctamente!')
    console.log(`📊 Total de productos creados: ${products.length}`)

    // Mostrar resumen por categoría
    for (const category of categories) {
      const count = products.filter(p => p.categoryId === category.id).length
      console.log(`   ${category.name}: ${count} productos`)
    }

  } catch (error) {
    console.error('❌ Error al crear productos:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedRealProducts()