import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { role, status, name, phone, address, notes } = body;

    // Update role if provided
    if (role !== undefined) {
      const { status: resStatus, data } = await proxyToBackend({
        path: `/api/admin/users/${id}/role`,
        method: 'PATCH',
        body: { role: String(role).toUpperCase() },
        cookie: req.headers.get('cookie'),
      });

      if (resStatus >= 400) {
        return NextResponse.json({ error: data.message || 'Failed to update role' }, { status: resStatus });
      }
    }

    // Update status if provided
    if (status !== undefined) {
      const isActive = status === 'ACTIVE' ? true : status === 'SUSPENDED' ? false : Boolean(status);
      const { status: resStatus, data } = await proxyToBackend({
        path: `/api/admin/users/${id}/status`,
        method: 'PATCH',
        body: { isActive },
        cookie: req.headers.get('cookie'),
      });

      if (resStatus >= 400) {
        return NextResponse.json({ error: data.message || 'Failed to update status' }, { status: resStatus });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'User updated successfully',
      user: { id, role, status, name, phone, address, notes },
    });
  } catch (error: any) {
    console.error('[Admin Update User Error]:', error);
    return NextResponse.json({ error: 'Failed to update user', details: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Deactivate the user via status update (soft delete)
    const { status: resStatus, data } = await proxyToBackend({
      path: `/api/auth/users/${id}/status`,
      method: 'PATCH',
      body: { isActive: false },
      cookie: req.headers.get('cookie'),
    });

    if (resStatus >= 400) {
      return NextResponse.json({ error: data.message || 'Failed to delete user' }, { status: resStatus });
    }

    return NextResponse.json({
      success: true,
      message: 'User account removed successfully',
    });
  } catch (error: any) {
    console.error('[Admin Delete User Error]:', error);
    return NextResponse.json({ error: 'Failed to delete user', details: error.message }, { status: 500 });
  }
}
