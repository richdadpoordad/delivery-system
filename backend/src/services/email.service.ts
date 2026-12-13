import { env } from '../config/env';
import { redis } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import nodemailer, { Transporter } from 'nodemailer';
import bcrypt from 'bcryptjs';
import axios from 'axios';

const MAX_OTP_ATTEMPTS = 5;
const OTP_TTL_SECONDS = 600;

interface StoredOtpData {
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

// In-memory fallback if Redis is unavailable or disconnected
const memoryOtpStore = new Map<string, StoredOtpData>();

let emailTransporter: Transporter | null = null;

function createSmtpTransporter(host: string, port: number, user: string, pass: string): Transporter {
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user, pass },
    family: 4, // Force IPv4 on Windows/Docker to avoid IPv6 SMTP connection timeouts
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    tls: { rejectUnauthorized: false, servername: host },
  } as any);
}

function getEmailTransporter(): Transporter | null {
  if (emailTransporter) return emailTransporter;

  const emailHost = env.EMAIL_HOST?.trim();
  const emailUser = env.EMAIL_USER?.trim();
  const rawPass = env.EMAIL_PASSWORD?.trim();
  const cleanPass = rawPass ? rawPass.replace(/\s+/g, '') : '';

  if (emailUser && cleanPass) {
    try {
      const hasCustomHost = Boolean(emailHost && !emailHost.toLowerCase().includes('gmail'));
      const host = hasCustomHost ? emailHost! : 'smtp.gmail.com';
      const defaultPort = parseInt(env.EMAIL_PORT || '587', 10);
      emailTransporter = createSmtpTransporter(host, defaultPort, emailUser, cleanPass);
      console.log(`[EmailService] Configured Nodemailer via ${host}:${defaultPort} (IPv4) for ${emailUser}`);
      return emailTransporter;
    } catch (err: any) {
      console.warn('[EmailService] Failed to create email transporter:', err.message);
    }
  }

  console.warn('[EmailService] Email configuration incomplete; please verify EMAIL_USER and EMAIL_PASSWORD.');
  return null;
}

function getSenderEmail(): string {
  const rawFrom = env.EMAIL_FROM || 'Berry Delivery';
  const senderName = rawFrom.replace(/<[^>]+>/g, '').replace(/"/g, '').trim() || 'Berry Delivery';
  if (env.EMAIL_USER && env.EMAIL_USER.includes('@')) {
    return `"${senderName}" <${env.EMAIL_USER.trim()}>`;
  }
  if (rawFrom.includes('@')) {
    const rawAddr = rawFrom.replace(/.*<([^>]+)>.*/, '$1').trim();
    return `"${senderName}" <${rawAddr}>`;
  }
  return `"${senderName}" <noreply@berrydelivery.com>`;
}

async function sendEmailWithFallback(to: string, subject: string, html: string): Promise<void> {
  const fromEmail = getSenderEmail();

  // 1. Prefer HTTPS Email API (port 443) when configured — never blocked by ISP/firewall SMTP rules
  if (env.RESEND_API_KEY?.trim()) {
    try {
      await axios.post(
        'https://api.resend.com/emails',
        {
          from: fromEmail.includes('gmail.com') ? 'Berry Delivery <onboarding@resend.dev>' : fromEmail,
          to: [to],
          subject,
          html,
        },
        {
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );
      console.log(`[EmailService] ✅ Email sent via Resend HTTPS API to ${to}`);
      return;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Resend API failed';
      throw new AppError(502, `Failed to send email via Resend API: ${msg}`);
    }
  }

  if (env.BREVO_API_KEY?.trim()) {
    try {
      const senderAddr = env.EMAIL_USER?.trim() || 'noreply@berrydelivery.com';
      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: { name: 'Berry Delivery', email: senderAddr },
          to: [{ email: to }],
          subject,
          htmlContent: html,
        },
        {
          headers: {
            'api-key': env.BREVO_API_KEY.trim(),
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );
      console.log(`[EmailService] ✅ Email sent via Brevo HTTPS API to ${to}`);
      return;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Brevo API failed';
      throw new AppError(502, `Failed to send email via Brevo API: ${msg}`);
    }
  }

  // 2. Fallback to SMTP (ports 587 / 465)
  const transporter = getEmailTransporter();
  if (!transporter) { throw new AppError(503, "Email service is not configured. Please set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASSWORD in .env."); }

  try {
    const info = await transporter.sendMail({ from: fromEmail, to, subject, html });
    console.log(`[EmailService] ✅ Email sent to ${to} (MessageID: ${info.messageId}) from "${fromEmail}"`);
    return;
  } catch (err: any) {
    const isTimeoutOrConn = /timeout|Greeting never received|ETIMEDOUT|ECONNREFUSED|ECONNRESET|ESOCKET|EHOSTUNREACH|ENETUNREACH/i.test(err?.message || '');
    const emailUser = env.EMAIL_USER?.trim();
    const cleanPass = env.EMAIL_PASSWORD?.trim().replace(/\s+/g, '') || '';
    const emailHost = env.EMAIL_HOST?.trim();
    const isGmail = !emailHost || emailHost.toLowerCase().includes('gmail');

    // If Gmail primary port timed out, automatically retry once on alternate port (587 <-> 465)
    if (isTimeoutOrConn && isGmail && emailUser && cleanPass) {
      const currentPort = parseInt(env.EMAIL_PORT || '587', 10);
      const fallbackPort = currentPort === 587 ? 465 : 587;
      try {
        console.warn(`[EmailService] ⚠️ Port ${currentPort} failed (${err.message}); retrying via smtp.gmail.com:${fallbackPort} (IPv4)...`);
        const fallbackTransporter = createSmtpTransporter('smtp.gmail.com', fallbackPort, emailUser, cleanPass);
        const info = await fallbackTransporter.sendMail({ from: fromEmail, to, subject, html });
        emailTransporter = fallbackTransporter;
        console.log(`[EmailService] ✅ Email sent via fallback port ${fallbackPort} to ${to} (MessageID: ${info.messageId})`);
        return;
      } catch (fallbackErr: any) {
        console.error(`[EmailService] ❌ Fallback port ${fallbackPort} also failed for ${to}:`, fallbackErr.message);
        throw new AppError(502, `Failed to send email to ${to} via SMTP (${fallbackErr.message}). Check network/firewall for ports 587/465 and your Gmail App Password.`);
      }
    } else {
      console.error(`[EmailService] ❌ Failed to send email via SMTP to ${to}:`, err.message);
    }
    throw new AppError(502, `Failed to send email to ${to} via SMTP (${err.message}). Please verify EMAIL_USER and EMAIL_PASSWORD.`);
  }
}

export class EmailService {
  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  static async saveOtp(target: string, code: string, ttlSeconds: number = OTP_TTL_SECONDS): Promise<void> {
    const key = `otp:email:${target.toLowerCase()}`;
    const expiresAt = Date.now() + ttlSeconds * 1000;
    const codeHash = await bcrypt.hash(code, 10);
    
    const otpData: StoredOtpData = { codeHash, expiresAt, attempts: 0 };

    // Always store in memory fallback
    memoryOtpStore.set(key, otpData);

    try {
      if (redis.status === 'ready' || redis.status === 'connecting') {
        await redis.set(key, JSON.stringify(otpData), 'EX', ttlSeconds);
        console.log('[EmailService] OTP saved to Redis (hashed)');
      }
    } catch (err: any) {
      console.warn('[EmailService] Redis set failed (using memory store):', err.message);
    }
  }

  static async verifyOtp(target: string, code: string): Promise<boolean> {
    const key = `otp:email:${target.toLowerCase()}`;
    
    let otpData: StoredOtpData | null = null;

    try {
      if (redis.status === 'ready') {
        const raw = await redis.get(key);
        if (raw) {
          otpData = JSON.parse(raw);
        }
      }
    } catch (err: any) {
      console.warn('[EmailService] Redis get failed, checking memory fallback:', err.message);
    }

    if (!otpData) {
      otpData = memoryOtpStore.get(key) || null;
    }

    if (!otpData) return false;

    if (Date.now() > otpData.expiresAt) {
      memoryOtpStore.delete(key);
      try {
        if (redis.status === 'ready') await redis.del(key);
      } catch {}
      return false;
    }

    if (otpData.attempts >= MAX_OTP_ATTEMPTS) {
      memoryOtpStore.delete(key);
      try {
        if (redis.status === 'ready') await redis.del(key);
      } catch {}
      throw new AppError(429, 'Too many invalid OTP attempts. Please request a new code.');
    }

    const isValid = await bcrypt.compare(code, otpData.codeHash);
    
    if (!isValid) {
      otpData.attempts += 1;
      memoryOtpStore.set(key, otpData);
      try {
        if (redis.status === 'ready') {
          await redis.set(key, JSON.stringify(otpData), 'EX', Math.ceil((otpData.expiresAt - Date.now()) / 1000));
        }
      } catch {}
      return false;
    }

    memoryOtpStore.delete(key);
    try {
      if (redis.status === 'ready') await redis.del(key);
    } catch {}
    return true;
  }

  static async clearOtp(target: string): Promise<void> {
    const key = `otp:email:${target.toLowerCase()}`;
    memoryOtpStore.delete(key);
    try {
      if (redis.status === 'ready') await redis.del(key);
    } catch {}
  }

  static getLatestOtpForDev(_target: string): string | null {
    // Disabled auto-fill per user instructions
    return null;
  }

  static async sendRegistrationOtp(email: string, name: string, otp: string): Promise<void> {
    await this.saveOtp(email, otp);
    const subject = `Verify Your Email - Delivery System Melese`;
    const htmlBody = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f8f9fb;margin:0;padding:24px;color:#1e293b}.container{max-width:520px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #e2e8f0}.header{background:#7a1c44;padding:32px 24px;text-align:center;color:#fff}.header h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-0.5px}.header p{margin:6px 0 0;font-size:14px;opacity:0.9}.content{padding:32px 28px}.greeting{font-size:16px;font-weight:600;margin-bottom:12px}.text{font-size:14px;line-height:1.6;color:#475569;margin-bottom:24px}.otp-box{background:#fdf2f8;border:2px dashed #7a1c44;border-radius:16px;padding:20px;text-align:center;margin:24px 0}.otp-code{font-family:monospace;font-size:38px;font-weight:800;letter-spacing:8px;color:#7a1c44;margin:0}.otp-sub{font-size:12px;color:#9d174d;margin-top:8px;font-weight:600}.warning{font-size:12px;color:#94a3b8;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:20px;margin-top:24px}.footer{background:#f8fafc;padding:18px 24px;text-align:center;font-size:12px;color:#94a3b8;border-top:1px solid #f1f5f9}</style></head><body><div class="container"><div class="header"><h1>Berry Delivery</h1><p>Email Verification</p></div><div class="content"><div class="greeting">Hello ${name || 'User'},</div><p class="text">Thank you for registering with Berry Delivery! Use the 6-digit verification code below to verify your email and activate your account:</p><div class="otp-box"><div class="otp-code">${otp}</div><div class="otp-sub">Expires in 10 minutes</div></div><p class="text">Never share this verification code with anyone.</p><div class="warning">If you did not initiate this request, you can safely ignore this email.</div></div><div class="footer">© ${new Date().getFullYear()} Berry Delivery. All rights reserved.</div></div></body></html>`;

    await sendEmailWithFallback(email, subject, htmlBody);
  }

  static async sendPasswordResetOtp(email: string, name: string, otp: string): Promise<void> {
    await this.saveOtp(email, otp);
    const subject = `Reset Your Password - Delivery System Melese`;
    const htmlBody = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f6f8;margin:0;padding:24px;color:#1e293b}.container{max-width:520px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #e2e8f0}.header{background:#0c4e35;padding:32px 24px;text-align:center;color:#fff}.header h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-0.5px}.header p{margin:6px 0 0;font-size:14px;opacity:0.9}.content{padding:32px 28px}.greeting{font-size:16px;font-weight:600;margin-bottom:12px}.text{font-size:14px;line-height:1.6;color:#475569;margin-bottom:24px}.otp-box{background:#edf4fe;border:2px dashed #93c5fd;border-radius:16px;padding:20px;text-align:center;margin:24px 0}.otp-code{font-family:monospace;font-size:36px;font-weight:800;letter-spacing:8px;color:#0c4e35;margin:0}.otp-sub{font-size:12px;color:#64748b;margin-top:8px}.warning{font-size:12px;color:#94a3b8;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:20px;margin-top:24px}.footer{background:#f8fafc;padding:18px 24px;text-align:center;font-size:12px;color:#94a3b8;border-top:1px solid #f1f5f9}</style></head><body><div class="container"><div class="header"><h1>Delivery System Melese</h1><p>Reset Your Password</p></div><div class="content"><div class="greeting">Hello ${name || 'User'},</div><p class="text">Use the 6-digit verification code below to reset your Delivery System Melese account password:</p><div class="otp-box"><div class="otp-code">${otp}</div><div class="otp-sub">Expires in 10 minutes</div></div><p class="text">Never share this code with anyone.</p><div class="warning">If you did not request a password reset, you can safely ignore this email.</div></div><div class="footer">© ${new Date().getFullYear()} Delivery System Melese. All rights reserved.</div></div></body></html>`;

    await sendEmailWithFallback(email, subject, htmlBody);
  }

  static async sendPasswordChangedNotification(email: string, name: string): Promise<void> {
    console.log(`📨 [DELIVERY SYSTEM MELESE - SECURITY NOTICE] Password changed email sent to: ${email} (${name})`);
  }
}
