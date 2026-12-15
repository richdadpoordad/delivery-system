import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

const STATUS_MAP: Record<string, string> = {
  PENDING: 'PENDING',
  CONFIRMED: 'PREPARING',
  PREPARING: 'PREPARING',
  READY_FOR_PICKUP: 'READY',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'CANCELLED',
};

const REVERSE_STATUS_MAP: Record<string, string> = {
  PENDING: 'PENDING',
  PREPARING: 'PREPARING',
  READY: 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

const PAYMENT_METHOD_MAP: Record<string, string> = {
  TELEBIRR: 'Telebirr',
  CBE_BIRR: 'CBE Birr',
  CHAPA: 'Chapa',
  CASH_ON_DELIVERY: 'Cash on Delivery',
};

const PAYMENT_STATUS_MAP: Record<string, string> = {
  COMPLETED: 'PAID',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
  PROCESSING: 'PENDING',
  PENDING: 'PENDING',
};

function mapOrder(o: any) {
  const items = Array.isArray(o.items)
    ? o.items
        .map((i: any) => `${i.qty || 1}x ${i.product?.name || i.productName || 'Item'}`)
        .join(', ')
    : '';
  const driverUser = o.driver?.user;
  const addressLine =
    o.deliveryAddress ||
    [o.address?.line1, o.address?.line2, o.address?.subCity, o.address?.city]
      .filter(Boolean)
      .join(', ');
  const etaMinutes = o.estimatedDelivery
    ? Math.max(5, Math.round((new Date(o.estimatedDelivery).getTime() - Date.now()) / 60000))
    : 25;

  return {
    id: o.id,
    orderNumber: `BRY-${String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase()}`,
    customerName: o.customer?.fullName || o.customer?.name || o.customer?.email || 'Customer',
    customerPhone: o.customer?.phone || '',
    customerEmail: o.customer?.email || '',
    vendorName: o.vendor?.storeName || 'Vendor',
    items,
    totalEtb: o.total ?? 0,
    status: STATUS_MAP[o.status] || o.status || 'PENDING',
    rawStatus: o.status,
    paymentMethod: PAYMENT_METHOD_MAP[o.paymentMethod] || o.paymentMethod || 'CHAPA',
    paymentStatus: PAYMENT_STATUS_MAP[o.paymentStatus] || 'PENDING',
    driverName: driverUser?.fullName || driverUser?.name,
    driverPhone: driverUser?.phone,
    deliveryAddress: addressLine || 'Addis Ababa',
    subcity: o.address?.subCity || o.address?.city || '',
    etaMinutes,
    createdAt: o.placedAt || o.createdAt,
    timeline: [{ time: 'Now', event: 'Order synced' }],
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.toString();

    const { status, data } = await proxyToBackend({
      path: '/api/admin/orders',
      method: 'GET',
      query,
      cookie: req.headers.get('cookie'),
    });

    if (status >= 400) {
      return NextResponse.json(data, { status });
    }

    const rawOrders = data.orders || [];
    return NextResponse.json({
      success: true,
      orders: rawOrders.map(mapOrder),
      total: data.pagination?.total ?? rawOrders.length,
      pagination: data.pagination,
    });
  } catch (error: any) {
    console.error('[Admin Orders API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve orders', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, reason } = body;

    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    if (status !== undefined) {
      const backendStatus = REVERSE_STATUS_MAP[status] || status;
      const res = await proxyToBackend({
        path: `/api/admin/orders/${id}/status`,
        method: 'PATCH',
        body: { status: backendStatus, reason },
        cookie: req.headers.get('cookie'),
      });
      if (res.status >= 400) {
        return NextResponse.json(res.data, { status: res.status });
      }
      return NextResponse.json({ success: true, order: mapOrder(res.data.order || { id, status: backendStatus }) });
    }

    return NextResponse.json({ error: 'No supported update fields' }, { status: 400 });
  } catch (error: any) {
    console.error('[Admin Update Order Error]:', error);
    return NextResponse.json({ error: 'Failed to update order', details: error.message }, { status: 500 });
  }
}
