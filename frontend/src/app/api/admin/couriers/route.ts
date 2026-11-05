import { NextRequest, NextResponse } from 'next/server';
import { courierFleet, addAuditLog } from '@/lib/admin-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const fleet = Array.from(courierFleet.values());
    return NextResponse.json({
      success: true,
      couriers: fleet,
      total: fleet.length,
    });
  } catch (error: any) {
    console.error('[Admin Couriers API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve courier fleet', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, currentZone } = body;

    if (!id) {
      return NextResponse.json({ error: 'Courier ID is required' }, { status: 400 });
    }

    const existing = courierFleet.get(id);
    if (!existing) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 });
    }

    const updated = {
      ...existing,
      ...(status && { status }),
      ...(currentZone && { currentZone }),
    };
    courierFleet.set(id, updated);

    addAuditLog({
      adminName: 'Platform Administrator',
      action: 'FLEET_STATUS_UPDATE',
      targetType: 'FLEET',
      targetId: id,
      details: `Updated courier ${updated.name}: Status=${status || updated.status}, Zone=${currentZone || updated.currentZone}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Courier fleet status updated',
      courier: updated,
    });
  } catch (error: any) {
    console.error('[Admin Update Courier Error]:', error);
    return NextResponse.json({ error: 'Failed to update courier', details: error.message }, { status: 500 });
  }
}
