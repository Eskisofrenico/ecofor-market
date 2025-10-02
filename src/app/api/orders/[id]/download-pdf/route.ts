// src/app/api/orders/[id]/download-pdf/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return new NextResponse('No autorizado', { status: 401 });
    }

    // Await params para Next.js 15
    const resolvedParams = await params;
    const orderId = resolvedParams.id;

    const order = await prisma.order.findUnique({
      where: { 
        id: orderId,
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                mainImage: true,
                sku: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            rut: true,
            phone: true,
            company: true,
          },
        },
      },
    });

    if (!order) {
      return new NextResponse('Pedido no encontrado', { status: 404 });
    }

    if (order.user.id !== session.user.id && session.user.role !== 'ADMIN') {
      return new NextResponse('No autorizado para este pedido', { status: 403 });
    }

    // Generar PDF usando importación dinámica para evitar problemas de tipos
    const ReactPDF = await import('@react-pdf/renderer');
    const React = await import('react');
    const { OrderComprobante } = await import('@/components/pdf/OrderComprobante');

    // Convertir tipos Prisma a tipos JavaScript nativos
    const orderData = {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      total: Number(order.total),
      createdAt: order.createdAt.toISOString(),
      shippingMethod: order.shippingMethod,
      estimatedDate: order.estimatedDate?.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.product.name,
        productSku: item.product.sku,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
      user: order.user ? {
        name: order.user.name,
        email: order.user.email,
        rut: order.user.rut || undefined,
        phone: order.user.phone || undefined,
        company: order.user.company || undefined,
      } : undefined,
    };

    // Crear elemento React y generar PDF
    const element = React.createElement(OrderComprobante, { orderData });
    
    // Usar any para evitar problemas de tipos (es seguro aquí)
    const pdfBuffer = await (ReactPDF as any).renderToBuffer(element);

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="comprobante-${order.orderNumber}.pdf"`,
      },
    });

  } catch (error) {
    console.error('Error generando PDF:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}