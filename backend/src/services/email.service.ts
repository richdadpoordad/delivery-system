/**
 * Transactional email delivery.
 *
 * Brevo is the primary provider (SDK v6 `BrevoClient`); Resend is a fallback.
 * This module only *sends* mail — OTP storage and verification live in
 * `otp.service.ts`so codes cannot leak into logs or be stored next to the
 * transport layer.
 *
 * Rule: never log an OTP, an API key or a full provider response body.
 */

import crypto from 'crypto';
import axios from 'axios';

import { env } from '../config/env';
import { AppError } from '../middlewares/errorHandler';

export interface ProviderFailure {
  statusCode?: number;
  message: string;
}

/** Normalise an SDK/axios error into the status code and message Brevo gave us. */
export function describeBrevoError(err: any): ProviderFailure {
  const rawStatus =
    err?.statusCode ??
    err?.status ??
    err?.response?.statusCode ??
    err?.response?.status;

  const message =
    err?.body?.message ??
    err?.body?.error ??
    err?.response?.body?.message ??
    err?.response?.data?.message ??
    err?.response?.data?.error ??
    err?.message ??
    'Unknown Brevo error';

  return {
    statusCode: typeof rawStatus === 'number' ? rawStatus : undefined,
    message: String(message),
  };
}

/** Same normalisation for Resend (axios). */
export function describeResendError(err: any): ProviderFailure {
  const statusCode = err?.response?.status;
  const message =
    err?.response?.data?.message ??
    err?.response?.data?.error ??
    err?.message ??
    'Unknown Resend error';
  return {
    statusCode: typeof statusCode === 'number' ? statusCode : undefined,
    message: String(message),
  };
}

async function sendEmailWithBrevo(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[EmailService] BREVO_API_KEY is not set — skipping Brevo.');
    return false;
  }

  // Brevo rejects requests whose `sender.email`is not an authenticated sender.
  // Never fall back to an arbitrary address: that silently loses every OTP mail.
  const senderEmail = env.BREVO_FROM_EMAIL?.trim();
  if (!senderEmail) {
    console.error(
      '[EmailService] BREVO_FROM_EMAIL is not set — configure a verified Brevo sender before sending mail.',
    );
    return false;
  }

  try {
    // Use axios directly instead of Brevo SDK to avoid fetch issues
    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: {
          name: env.BREVO_FROM_NAME || 'Delivery System',
          email: senderEmail,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      },
      {
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

 console.log(`[EmailService] Brevo email sent successfully (status ${response.status})`);
    console.log(`[EmailService] Brevo messageId:`, response.data?.messageId);
    return true;
  } catch (err: any) {
    const { statusCode, message } = describeBrevoError(err);
    console.error(
      `[EmailService]  Brevo send failed — status: ${statusCode ?? 'n/a'} | message: ${message}`,
    );
    console.error(`[EmailService] Full error:`, err?.response?.data || err?.message || err);
    if (statusCode === 400 || statusCode === 401 || statusCode === 403 || statusCode === 422) {
      console.error(
        `[EmailService] Brevo rejected the request for sender "${senderEmail}". Verify BREVO_API_KEY and that this address is an authenticated sender in Brevo (SMTP & API → Senders).`,
      );
    }
    return false;
  }
}

async function sendEmailWithResend(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[EmailService] RESEND_API_KEY is not set — skipping Resend.');
    return false;
  }

  try {
    // No httpsAgent / rejectUnauthorized override: certificate verification stays on.
    await axios.post(
      'https://api.resend.com/emails',
      {
        from: env.EMAIL_FROM || 'Delivery System <onboarding@resend.dev>',
        to: [to],
        subject,
        html,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      },
    );

    console.log('[EmailService] Resend accepted the message');
    return true;
  } catch (err: any) {
    const { statusCode, message } = describeResendError(err);
    console.error(
      `[EmailService] Resend send failed — status: ${statusCode ?? 'n/a'} | message: ${message}`,
    );
    return false;
  }
}

async function sendEmailWithFallback(to: string, subject: string, html: string): Promise<void> {
  // Brevo first: it is the configured provider and needs no domain for the
  // verified sender. Resend is only a backup.
  const hasBrevo = Boolean(env.BREVO_API_KEY?.trim() && env.BREVO_FROM_EMAIL?.trim());
  const hasResend = Boolean(env.RESEND_API_KEY?.trim());
  if (await sendEmailWithBrevo(to, subject, html)) return;
  if (await sendEmailWithResend(to, subject, html)) return;

  if (!hasBrevo && !hasResend) {
    throw new AppError(503, 'Email service is not configured. Set BREVO_API_KEY/BREVO_FROM_EMAIL (or RESEND_API_KEY) on the backend.');
  }
  throw new AppError(502, 'We could not send the email right now. Please try again shortly.');
}

/** 6-digit code from a cryptographic source. */
export function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function otpEmailShell(options: {
  heading: string;
  subheading: string;
  intro: string;
  code: string;
  footer: string;
}): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport"content="width=device-width,initial-scale=1"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f8fb;margin:0;padding:24px;color:#1e293b}.container{max-width:520px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #e2e8f0}.header{background:linear-gradient(90deg,#064E75,#0A5F99);padding:32px 24px;text-align:center;color:#fff}.header h1{margin:0;font-size:23px;font-weight:800;letter-spacing:-0.4px}.header p{margin:6px 0 0;font-size:13px;opacity:.9}.content{padding:32px 28px}.text{font-size:14px;line-height:1.6;color:#475569;margin:0 0 20px}.otp-box{background:#eff6ff;border:2px dashed #0A5F99;border-radius:16px;padding:20px;text-align:center;margin:24px 0}.otp-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:36px;font-weight:800;letter-spacing:8px;color:#064E75;margin:0}.otp-sub{font-size:12px;color:#0A5F99;margin-top:8px;font-weight:600}.warning{font-size:12px;color:#94a3b8;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:18px;margin-top:22px}.footer{background:#f8fafc;padding:16px 24px;text-align:center;font-size:12px;color:#94a3b8;border-top:1px solid #f1f5f9}</style></head><body><div class="container"><div class="header"><h1>${options.heading}</h1><p>${options.subheading}</p></div><div class="content"><p class="text">${options.intro}</p><div class="otp-box"><p class="otp-code">${options.code}</p><p class="otp-sub">Expires in 10 minutes · single use</p></div><div class="warning">${options.footer}</div></div><div class="footer">© ${new Date().getFullYear()} Berry Delivery. All rights reserved.</div></div></body></html>`;
}

export class EmailService {
  /** Kept for flows that manage their own hashed codes (e.g. vendor verification). */
  static generateOtp(): string {
    return generateSixDigitCode();
  }

  static async sendRegistrationOtp(email: string, name: string, code: string): Promise<void> {
    const html = otpEmailShell({
      heading: 'Verify your email',
      subheading: 'Berry Delivery registration',
      intro: `Hello ${name || 'there'}, use the code below to verify this email address and activate your account.`,
      code,
      footer:
        'If you did not create a Berry Delivery account, ignore this email — no account will be activated.',
    });
    await sendEmailWithFallback(email, 'Your Berry Delivery verification code', html);
  }

  static async sendPasswordResetOtp(email: string, name: string, code: string): Promise<void> {
    const html = otpEmailShell({
      heading: 'Reset your password',
      subheading: 'Berry Delivery account security',
      intro: `Hello ${name || 'there'}, use the code below to choose a new password. All other sessions will be signed out once it is changed.`,
      code,
      footer:
        'If you did not ask for a password reset, ignore this email — your password stays unchanged.',
    });
    await sendEmailWithFallback(email, 'Your Berry Delivery password reset code', html);
  }

  static async sendPasswordChangedNotification(email: string, name: string): Promise<void> {
    const html = `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f8fb;padding:24px;color:#1e293b"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:28px"><h1 style="font-size:20px;color:#064E75;margin:0 0 12px">Your password was changed</h1><p style="font-size:14px;line-height:1.6;color:#475569">Hello ${name || 'there'}, the password for your Berry Delivery account (${email}) was just changed, and all other sessions were signed out.</p><p style="font-size:13px;color:#94a3b8;margin-top:20px">If this was not you, reset your password immediately and contact support.</p></div></body></html>`;
    await sendEmailWithFallback(email, 'Your Berry Delivery password was changed', html);
  }
}
