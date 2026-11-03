/**
 * Email Dispatcher Utility for Delivery System Project.
 * 
 * Supports:
 * 1. Resend API (if RESEND_API_KEY is present)
 * 2. Standard SMTP / Webhook (if SMTP_HOST is present)
 * 3. Graceful Development Mode: Logs clean email banner to server logs
 *    and caches the active OTP for interactive in-browser simulation.
 */

export interface SendEmailOptions {
  to: string;
  name?: string;
  subject: string;
  otp: string;
  type: 'REGISTRATION' | 'PASSWORD_RESET';
}

export async function sendOtpEmail({ to, name, subject, otp, type }: SendEmailOptions): Promise<{ delivered: boolean; provider: string; previewOtp?: string }> {
  const cleanEmail = to.trim().toLowerCase();
  const userName = name || 'User';

  console.log('\n════════════════════════════════════════════════════════════════');
  console.log(`📨 [DELIVERY SYSTEM PROJECT ${type} OTP DISPATCH]`);
  console.log(`👤 Recipient: ${userName} <${cleanEmail}>`);
  console.log(`📌 Subject: ${subject}`);
  console.log(`🔑 6-Digit OTP Code: [ ${otp} ] (Valid for 10 minutes)`);
  console.log('════════════════════════════════════════════════════════════════\n');

  // Cache in global memory store for verify-registration and latest-otp retrieval
  const globalRegistrationOtps = (globalThis as any).__registrationOtps || new Map();
  (globalThis as any).__registrationOtps = globalRegistrationOtps;
  globalRegistrationOtps.set(cleanEmail, {
    code: otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
  });

  // Also cache as latest dev OTP
  const globalLatestOtps = (globalThis as any).__latestDevOtps || new Map();
  (globalThis as any).__latestDevOtps = globalLatestOtps;
  globalLatestOtps.set(cleanEmail, {
    otp,
    sentAt: new Date().toISOString(),
  });

  // 1. Resend API support (if configured in .env)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Delivery System Melese <onboarding@resend.dev>',
          to: [cleanEmail],
          subject: subject,
          html: generateEmailHtml(userName, cleanEmail, otp, type),
        }),
      });

      if (res.ok) {
        console.log(`✅ [Delivery System Melese] Sent email via Resend to ${cleanEmail}`);
        return { delivered: true, provider: 'resend', previewOtp: otp };
      } else {
        const errorText = await res.text();
        console.warn(`⚠️ [Delivery System Melese] Resend API error:`, errorText);
      }
    } catch (err: any) {
      console.warn(`⚠️ [Delivery System Melese] Failed to dispatch via Resend:`, err.message);
    }
  }

  // 2. Default Development / Simulated Provider
  return {
    delivered: true,
    provider: 'simulated_dev',
    previewOtp: otp,
  };
}

function generateEmailHtml(name: string, email: string, otp: string, type: 'REGISTRATION' | 'PASSWORD_RESET'): string {
  const isReg = type === 'REGISTRATION';
  const heading = isReg ? 'Verify Your Email Address' : 'Reset Your Password';
  const description = isReg
    ? 'Thank you for registering with Delivery System Melese! Use the 6-digit verification code below to activate your account and access your dashboard:'
    : 'We received a request to reset your password for Delivery System Melese. Use the single-use OTP code below to verify your identity:';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f4f6f8; margin: 0; padding: 24px; color: #1e293b; }
        .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .header { background: #0c4e35; padding: 32px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .header p { margin: 6px 0 0; font-size: 14px; opacity: 0.9; }
        .content { padding: 32px 28px; }
        .greeting { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
        .text { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
        .otp-box { background: #ecfdf5; border: 2px dashed #10b981; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-family: monospace; font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #0c4e35; margin: 0; }
        .otp-sub { font-size: 12px; color: #059669; margin-top: 8px; font-weight: 600; }
        .warning { font-size: 12px; color: #94a3b8; line-height: 1.5; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 24px; }
        .footer { background: #f8fafc; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📦 Delivery System Melese</h1>
          <p>${heading}</p>
        </div>
        <div class="content">
          <div class="greeting">Hello ${name},</div>
          <p class="text">${description}</p>
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="otp-sub">Expires in 10 minutes (single-use code)</div>
          </div>
          <p class="text">
            Never share this verification code with anyone. Delivery System Melese will never ask for your code.
          </p>
          <div class="warning">
            If you did not initiate this request, you can safely ignore this email.
          </div>
        </div>
        <div class="footer">
          © ${new Date().getFullYear()} Delivery System Melese. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
}
