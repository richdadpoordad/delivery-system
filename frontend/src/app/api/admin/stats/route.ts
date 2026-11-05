import { NextRequest, NextResponse } from 'next/server';
import { orders, courierFleet } from '@/lib/admin-store';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // 1. Fetch user stats from backend
    let usersStats = { total: 0, customers: 0, couriers: 0, dispatchers: 0, admins: 0 };
    try {
      const { data } = await proxyToBackend({
        path: '/api/auth/users',
        method: 'GET',
        query: 'limit=1000',
        cookie: req.headers.get('cookie'),
      });
      const users = data.users || data.data || [];
      usersStats = {
        total: users.length,
        customers: users.filter((u: any) => u.role === 'customer' || u.role === 'CUSTOMER').length,
        couriers: users.filter((u: any) => u.role === 'courier' || u.role === 'COURIER' || u.role === 'DRIVER').length,
        dispatchers: users.filter((u: any) => u.role === 'dispatcher' || u.role === 'DISPATCHER').length,
        admins: users.filter((u: any) => u.role === 'admin' || u.role === 'ADMIN' || u.role === 'ADMINISTRATOR').length,
      };
    } catch (err) {
      console.warn('[Admin Stats] Could not fetch user stats from backend:', err);
    }

    // 2. Order stats from in-memory store
    const allOrders = Array.from(orders.values());
    const pendingOrders = allOrders.filter((o) => o.status === 'PENDING').length;
    const preparingOrders = allOrders.filter((o) => o.status === 'PREPARING').length;
    const readyOrders = allOrders.filter((o) => o.status === 'READY').length;
    const outForDeliveryOrders = allOrders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;
    const deliveredOrders = allOrders.filter((o) => o.status === 'DELIVERED').length;
    const cancelledOrders = allOrders.filter((o) => o.status === 'CANCELLED').length;

    const totalVolumeEtb = allOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + (o.totalEtb || 0), 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayVolumeEtb = allOrders
      .filter((o) => o.status !== 'CANCELLED' && new Date(o.createdAt) >= todayStart)
      .reduce((sum, o) => sum + (o.totalEtb || 0), 0);

    // 3. Fleet stats from in-memory store
    const fleet = Array.from(courierFleet.values());
    const onlineCouriers = fleet.filter((c) => c.status === 'ONLINE' || c.status === 'ON_DELIVERY').length;
    const onDeliveryCouriers = fleet.filter((c) => c.status === 'ON_DELIVERY').length;

    return NextResponse.json({
      success: true,
      stats: {
        users: usersStats,
        orders: {
          total: allOrders.length,
          pending: pendingOrders,
          preparing: preparingOrders,
          ready: readyOrders,
          outForDelivery: outForDeliveryOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders,
          activeTotal: pendingOrders + preparingOrders + readyOrders + outForDeliveryOrders,
        },
        revenue: {
          totalEtb: totalVolumeEtb,
          todayEtb: todayVolumeEtb,
          currency: 'ETB',
        },
        fleet: {
          totalCouriers: fleet.length || usersStats.couriers,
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
