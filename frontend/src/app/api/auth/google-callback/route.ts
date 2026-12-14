import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // 'login' or 'register'
  const error = searchParams.get('error');

  // Handle Google OAuth cancellation/error
  if (error) {
    const errorDescription = searchParams.get('error_description') || 'Authentication cancelled';
    return NextResponse.redirect(
      `${FRONTEND_URL}/login?error=${encodeURIComponent(errorDescription)}`
    );
  }

  // Missing authorization code
  if (!code) {
    return NextResponse.redirect(
      `${FRONTEND_URL}/login?error=${encodeURIComponent('Missing authorization code')}`
    );
  }

  try {
    // Exchange authorization code with backend
    const response = await fetch(`${API_URL}/api/auth/google/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        state: state || 'login',
        redirectUri: `${FRONTEND_URL}/api/auth/google-callback`,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Google authentication failed');
    }

    const { user, accessToken, refreshToken } = data.data || data;

    // Check if user needs to select role (new registration)
    if (user.role === 'PENDING' || user.role === 'pending' || !user.role) {
      // Redirect to role selection with tokens
      return NextResponse.redirect(
        `${FRONTEND_URL}/select-role?` +
        `email=${encodeURIComponent(user.email)}` +
        `&token=${encodeURIComponent(accessToken)}` +
        `&refresh=${encodeURIComponent(refreshToken)}` +
        `&from=google`
      );
    }

    // User has role - redirect to dashboard with tokens
    const dashboardPaths: Record<string, string> = {
      'CUSTOMER': '/dashboard/customer',
      'customer': '/dashboard/customer',
      'DRIVER': '/dashboard/driver',
      'driver': '/dashboard/driver',
      'COURIER': '/dashboard/driver', // Courier uses driver dashboard
      'courier': '/dashboard/driver',
      'VENDOR': '/dashboard/vendor',
      'vendor': '/dashboard/vendor',
      'ADMIN': '/admin',
      'admin': '/admin',
    };

    const dashboardPath = dashboardPaths[user.role] || '/dashboard/customer';

    return NextResponse.redirect(
      `${FRONTEND_URL}${dashboardPath}?` +
      `token=${encodeURIComponent(accessToken)}` +
      `&refresh=${encodeURIComponent(refreshToken)}` +
      `&from=google`
    );

  } catch (error: any) {
    console.error('[Google OAuth Callback] Error:', error);
    return NextResponse.redirect(
      `${FRONTEND_URL}/login?error=${encodeURIComponent(error.message || 'Authentication failed')}`
    );
  }
}
