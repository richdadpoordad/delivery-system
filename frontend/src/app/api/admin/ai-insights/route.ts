import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/admin/ai-insights - Aggregated AI system metrics for the admin dashboard
export async function GET(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie');

    const [metricsRes, alertsRes, fraudRes] = await Promise.all([
      proxyToBackend({ path: '/api/ai/advanced/metrics', method: 'GET', cookie }),
      proxyToBackend({ path: '/api/ai/advanced/alerts?limit=10', method: 'GET', cookie }),
      proxyToBackend({ path: '/api/ai/advanced/fraud/detections?limit=10&reviewed=false', method: 'GET', cookie }),
    ]);

    const metrics = metricsRes.status < 400 ? metricsRes.data?.data : null;
    const alerts = alertsRes.status < 400 ? alertsRes.data?.data || [] : [];
    const fraudData = fraudRes.status < 400 ? fraudRes.data?.data : null;
    const fraud = Array.isArray(fraudData) ? fraudData : fraudData?.detections || [];

    return NextResponse.json({
      success: true,
      insights: {
        available: Boolean(metrics),
        systemHealth: metrics?.systemHealth || null,
        errorRecovery: metrics?.errorRecovery || null,
        fraudDetection: metrics?.fraudDetection || null,
        alerts: Array.isArray(alerts) ? alerts : [],
        pendingFraudReviews: Array.isArray(fraud) ? fraud.length : 0,
      },
    });
  } catch (error: any) {
    console.error('[Admin AI Insights Error]:', error);
    return NextResponse.json({ success: false, insights: { available: false } }, { status: 200 });
  }
}
