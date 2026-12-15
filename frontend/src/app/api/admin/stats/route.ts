import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie');

    const [statsRes, driversRes] = await Promise.all([
      proxyToBackend({ path: '/api/admin/stats', method: 'GET', cookie }),
      proxyToBackend({ path: '/api/admin/drivers', method: 'GET', cookie }),
    ]);

    if (statsRes.status >= 400) {
      return NextResponse.json(statsRes.data, { status: statsRes.status });
    }

    const s = statsRes.data || {};
    const sc = s.statusCounts || {};
    const activeStatuses = ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'];
    const activeTotal = activeStatuses.reduce((sum, st) => sum + (sc[st] || 0), 0);

    const drivers = driversRes.status < 400 ? driversRes.data.drivers || [] : [];
    const onlineCouriers = drivers.filter(
      (d: any) => d.driver?.isOnline && d.isActive !== false && d.userStatus === 'ACTIVE' && (d.activeDeliveries || 0) === 0
    ).length;
    const onDeliveryCouriers = drivers.filter((d: any) => (d.activeDeliveries || 0) > 0).length;

    return NextResponse.json({
      success: true,
      stats: {
        users: {
          total: s.totalUsers || 0,
          customers: Math.max(0, (s.totalUsers || 0) - (s.totalVendors || 0) - (s.totalDrivers || 0)),
          couriers: s.totalDrivers || drivers.length,
          dispatchers: 0,
          admins: 0,
        },
        orders: {
          total: s.totalOrders || 0,
          pending: s.pendingOrders || sc.PENDING || 0,
          activeTotal,
          delivered: sc.DELIVERED || 0,
          cancelled: sc.CANCELLED || 0,
          deliveredToday: s.deliveredToday || 0,
        },
        revenue: {
          totalEtb: s.totalRevenue || 0,
          todayEtb: s.revenueToday || 0,
          currency: 'ETB',
        },
        fleet: {
          totalCouriers: drivers.length || s.totalDrivers || 0,
          onlineCouriers,
          onDeliveryCouriers,
        },
      },
    });
  } catch (error: any) {
    console.error('[Admin Stats API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve admin stats', details: error.message }, { status: 500 });
  }
}
