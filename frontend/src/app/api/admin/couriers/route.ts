import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

const VEHICLE_LABELS: Record<string, string> = {
  BICYCLE: 'Bicycle',
  MOTORCYCLE: 'Motorcycle',
  CAR: 'Car',
  VAN: 'Van',
  TRUCK: 'Van',
};

export async function GET(req: NextRequest) {
  try {
    const { status, data } = await proxyToBackend({
      path: '/api/admin/drivers',
      method: 'GET',
      cookie: req.headers.get('cookie'),
    });

    if (status >= 400) {
      return NextResponse.json(data, { status });
    }

    const drivers = data.drivers || [];
    const couriers = drivers.map((d: any) => ({
      id: d.id,
      userId: d.userId,
      name: d.fullName || 'Driver',
      phone: d.phone || '',
      vehicleType: VEHICLE_LABELS[d.driver?.vehicleType] || 'Motorcycle',
      licensePlate: d.driver?.licensePlate,
      isVerified: !!d.isVerified,
      userStatus: d.userStatus,
      status:
        (d.activeDeliveries || 0) > 0
          ? 'ON_DELIVERY'
          : d.driver?.isOnline && d.isActive !== false && d.userStatus === 'ACTIVE'
            ? 'ONLINE'
            : 'OFFLINE',
      currentZone: 'Addis Ababa',
      rating: d.driver?.rating ?? 0,
      completedToday: d.completedDeliveries ?? d.driver?.totalDeliveries ?? 0,
      activeOrderId: undefined,
    }));

    return NextResponse.json({ success: true, couriers, total: couriers.length });
  } catch (error: any) {
    console.error('[Admin Couriers API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve courier fleet', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, action, isVerified } = body as { id?: string; status?: string; action?: string; isVerified?: boolean };

    if (!id) {
      return NextResponse.json({ error: 'Courier ID is required' }, { status: 400 });
    }

    // Approve / reject driver verification
    if (action === 'verify' || typeof isVerified === 'boolean') {
      const { status: resStatus, data } = await proxyToBackend({
        path: `/api/admin/drivers/${id}/verify`,
        method: 'PATCH',
        body: { isVerified: typeof isVerified === 'boolean' ? isVerified : true },
        cookie: req.headers.get('cookie'),
      });
      if (resStatus >= 400) return NextResponse.json(data, { status: resStatus });
      return NextResponse.json({ success: true, message: isVerified === false ? 'Driver rejected' : 'Driver approved', driver: data.driver });
    }

    const isOnline = status !== 'OFFLINE';
    const { status: resStatus, data } = await proxyToBackend({
      path: `/api/admin/drivers/${id}/status`,
      method: 'PATCH',
      body: { isOnline },
      cookie: req.headers.get('cookie'),
    });

    if (resStatus >= 400) {
      return NextResponse.json(data, { status: resStatus });
    }

    return NextResponse.json({ success: true, message: 'Courier fleet status updated', driver: data.driver });
  } catch (error: any) {
    console.error('[Admin Update Courier Error]:', error);
    return NextResponse.json({ error: 'Failed to update courier', details: error.message }, { status: 500 });
  }
}
