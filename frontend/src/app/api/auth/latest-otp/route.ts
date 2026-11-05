import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Auto-fill OTP endpoint disabled per user security requirement.
 * All verification codes must be retrieved from the email sent by "Delivery System Melese".
 */
export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Auto-fill OTP is disabled. Please check your email inbox for the code from Delivery System Melese.',
    otp: null,
  });
}
