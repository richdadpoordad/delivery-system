import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

const REVERSE_STATUS_MAP: Record<string, string> = {
  PENDING: 'PENDING',
  PREPARING: 'PREPARING',
  READY: 'READY_FOR_PICKUP',
  READY_FOR_PICKUP: 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

function mapOrder(o: any) {
  const customerName = o.customer?.fullName || o.customer?.name || o.customer?.email || 'Customer';
  const driverUser = o.driver?.user;
  const addressLine =
    o.deliveryAddress ||
    [o.address?.line1, o.address?.line2, o.address?.subCity, o.address?.city]
      .filter(Boolean)
      .join(', ');

  return {
    id: o.id,
    trackingCode: String(o.id).replace(/-/g, '').slice(0, 8).toUpperCase(),
    status: o.status || 'PENDING',
    total: o.total ?? 0,
    placedAt: o.placedAt || o.createdAt,
    confirmedAt: o.confirmedAt,
    deliveredAt: o.deliveredAt,
    customer: {
      name: customerName,
      fullName: customerName,
      phone: o.customer?.phone || '',
      email: o.customer?.email || '',
    },
    vendor: { storeName: o.vendor?.storeName || 'Vendor' },
    driver: driverUser
      ? {
          id: o.driver.id,
          fullName: driverUser.fullName || driverUser.name || 'Driver',
          phone: driverUser.phone || '',
        }
      : undefined,
    driverId: o.driverId || o.driver?.id,
    address: {
      street: addressLine || 'Address unavailable',
      city: o.address?.city || 'Addis Ababa',
      latitude: o.address?.latitude,
      longitude: o.address?.longitude,
    },
    items: Array.isArray(o.items)
      ? o.items.map((i: any) => ({
          id: i.id,
          quantity: i.qty || 1,
          price: i.unitPrice ?? i.price ?? 0,
          product: { name: i.productName || i.product?.name || 'Item' },
        }))
      : [],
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
