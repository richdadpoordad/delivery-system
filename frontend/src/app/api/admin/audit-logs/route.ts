import { NextRequest, NextResponse } from 'next/server';
import { auditLogs } from '@/lib/admin-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));

    const logs = [...auditLogs].reverse().slice(0, limit);
    return NextResponse.json({
      success: true,
      logs,
      total: logs.length,
    });
  } catch (error: any) {
    console.error('[Admin Audit Logs API Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve audit logs', details: error.message }, { status: 500 });
  }
}
