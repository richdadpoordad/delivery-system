import { NextRequest, NextResponse } from 'next/server';
import { orders, addAuditLog, type OrderRecord } from '@/lib/admin-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ALL';
    const search = searchParams.get('search') || '';

    let list = Array.from(orders.values());

    if (status && status !== 'ALL') {
      list = list.filter((o) => o.status === status);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.vendorName.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return NextResponse.json({
      success: true,
      orders: list,
      total: list.length,
    });
  } catch (error: any) {
    console.error('[Admin Orders API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve orders', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, courierId, courierName, courierPhone, estimatedDeliveryMinutes } = body;

    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const existing = orders.get(id);
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const updates: Partial<OrderRecord> = {};
    if (status !== undefined) updates.status = status;
    if (courierId !== undefined) updates.courierId = courierId;
    if (courierName !== undefined) updates.courierName = courierName;
    if (courierPhone !== undefined) updates.courierPhone = courierPhone;
    if (estimatedDeliveryMinutes !== undefined) updates.estimatedDeliveryMinutes = estimatedDeliveryMinutes;

    const updated = { ...existing, ...updates, updatedAt: new Date() };
    orders.set(id, updated);

    addAuditLog({
      adminName: 'Platform Administrator',
      action: 'ORDER_STATUS_UPDATE',
      targetType: 'ORDER',
      targetId: id,
      details: `Updated Order ${existing.orderNumber}: Status=${updates.status || existing.status}, Courier=${updates.courierName || existing.courierName || 'Unassigned'}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Order updated successfully',
      order: updated,
    });
  } catch (error: any) {
    console.error('[Admin Update Order Error]:', error);
    return NextResponse.json({ error: 'Failed to update order', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      deliveryAddress,
      vendorName,
      items,
      totalEtb,
      paymentMethod,
      courierName,
    } = body;

    if (!customerName || !customerPhone || !deliveryAddress || !vendorName || !items || !totalEtb) {
      return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 });
    }

    const orderNumber = `BRY-${9400 + orders.size + 1}`;
    const id = `ord-${Date.now()}`;

    const newOrder: OrderRecord = {
      id,
      orderNumber,
      customerName,
      customerPhone,
      deliveryAddress,
      vendorName,
      items,
      totalEtb: Number(totalEtb),
      status: 'PENDING',
      paymentMethod: paymentMethod || 'Cash on Delivery',
      courierName: courierName || undefined,
      estimatedDeliveryMinutes: 30,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    orders.set(id, newOrder);

    addAuditLog({
      adminName: 'Platform Administrator',
      action: 'CREATE_ORDER',
      targetType: 'ORDER',
      targetId: id,
      details: `Dispatched manual order ${newOrder.orderNumber} for customer ${customerName} (${totalEtb} ETB)`,
    });

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      order: newOrder,
    });
  } catch (error: any) {
    console.error('[Admin Create Order Error]:', error);
    return NextResponse.json({ error: 'Failed to create order', details: error.message }, { status: 500 });
  }
}
