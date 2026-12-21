import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.toString();

    const { status, data } = await proxyToBackend({
      path: '/api/admin/users',
      method: 'GET',
      query,
      cookie: req.headers.get('cookie'),
    });

    if (status >= 400) {
      return NextResponse.json(data, { status });
    }

    // Adapt backend response format to admin dashboard format
    const users = data.users || data.data?.users || [];
    const sanitizedUsers = users.map((u: any) => ({
      id: u.id,
      name: u.name || u.fullName || u.email || 'User',
      email: u.email || '',
      phone: u.phone || '',
      role: u.role || 'CUSTOMER',
      status: u.status || (u.isActive === false ? 'SUSPENDED' : 'ACTIVE'),
      address: u.address || '',
      ordersCount: u.ordersCount || u._count?.orders || 0,
      totalSpent: u.totalSpent || 0,
      notes: u.notes || '',
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      users: sanitizedUsers,
      total: data.total || sanitizedUsers.length,
      page: data.page || 1,
      limit: data.limit || 50,
      totalPages: data.totalPages || 1,
    });
  } catch (error: any) {
    console.error('[Admin Users API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve users', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, role, status, address, notes } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    // Register user via backend
    const { status: resStatus, data } = await proxyToBackend({
      path: '/api/auth/register',
      method: 'POST',
      body: {
        name,
        email: email || `user_${Date.now()}@berry.local`,
        phone,
        password: `Temp${Date.now()}!`,
        role: (role || 'customer').toLowerCase(),
      },
      cookie: req.headers.get('cookie'),
    });

    if (!data.success && resStatus >= 400) {
      return NextResponse.json({ error: data.message || 'Failed to create user' }, { status: resStatus });
    }

    return NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: data.user || {
        id: data.id,
        name,
        email,
        phone,
        role: role || 'customer',
        status: status || 'ACTIVE',
        address: address || '',
      },
    });
  } catch (error: any) {
    console.error('[Admin Create User Error]:', error);
    return NextResponse.json({ error: 'Failed to create user', details: error.message }, { status: 500 });
  }
}
