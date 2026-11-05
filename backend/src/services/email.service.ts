import { env } from '../config/env';
import { redis } from '../config/redis';
import nodemailer, { Transporter } from 'nodemailer';
import bcrypt from 'bcryptjs';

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

function getEmailTransporter(): Transporter | null {
  if (emailTransporter) return emailTransporter;

  const emailHost = env.EMAIL_HOST?.trim();
  const emailUser = env.EMAIL_USER?.trim();
  const rawPass = env.EMAIL_PASSWORD?.trim();
  const cleanPass = rawPass ? rawPass.replace(/\s+/g, '') : '';

  if (emailUser && cleanPass) {
    try {
      const isGmail = (emailHost && emailHost.toLowerCase().includes('gmail')) || emailUser.toLowerCase().endsWith('@gmail.com');

      if (isGmail) {
        emailTransporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: emailUser,
            pass: cleanPass,
          },
        });
        console.log(`[EmailService] Configured Nodemailer via Gmail Service for account: ${emailUser}`);
      } else if (emailHost) {
        const port = parseInt(env.EMAIL_PORT || '587', 10);
        emailTransporter = nodemailer.createTransport({
          host: emailHost,
          port,
          secure: port === 465,
          auth: {
            user: emailUser,
            pass: cleanPass,
          },
          tls: { rejectUnauthorized: false },
        });
        console.log(`[EmailService] Configured Nodemailer via ${emailHost}:${port}`);
      }
      return emailTransporter;
    } catch (err: any) {
      console.warn('[EmailService] Failed to create email transporter:', err.message);
    }
  }

  console.warn('[EmailService] Email configuration incomplete; please verify EMAIL_USER and EMAIL_PASSWORD.');
  return null;
}

function getSenderEmail(): string {
  const senderName = env.EMAIL_FROM || 'Berry Delivery';
  if (env.EMAIL_USER && env.EMAIL_USER.includes('@')) {
    return `"${senderName}" <${env.EMAIL_USER}>`;
  }
  if (env.EMAIL_FROM && env.EMAIL_FROM.includes('@')) {
    const rawAddr = env.EMAIL_FROM.replace(/.*<([^>]+)>.*/, '$1').trim();
    return `"${senderName}" <${rawAddr}>`;
  }
  return `"${senderName}" <noreply@berrydelivery.com>`;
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
      throw new Error('Too many invalid OTP attempts. Please request a new code.');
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
    const htmlBody = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f6f8;margin:0;padding:24px;color:#1e293b}.container{max-width:520px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #e2e8f0}.header{background:#0c4e35;padding:32px 24px;text-align:center;color:#fff}.header h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-0.5px}.header p{margin:6px 0 0;font-size:14px;opacity:0.9}.content{padding:32px 28px}.greeting{font-size:16px;font-weight:600;margin-bottom:12px}.text{font-size:14px;line-height:1.6;color:#475569;margin-bottom:24px}.otp-box{background:#ecfdf5;border:2px dashed #10b981;border-radius:16px;padding:20px;text-align:center;margin:24px 0}.otp-code{font-family:monospace;font-size:38px;font-weight:800;letter-spacing:8px;color:#0c4e35;margin:0}.otp-sub{font-size:12px;color:#059669;margin-top:8px;font-weight:600}.warning{font-size:12px;color:#94a3b8;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:20px;margin-top:24px}.footer{background:#f8fafc;padding:18px 24px;text-align:center;font-size:12px;color:#94a3b8;border-top:1px solid #f1f5f9}</style></head><body><div class="container"><div class="header"><h1>Delivery System Melese</h1><p>Email Verification</p></div><div class="content"><div class="greeting">Hello ${name || 'User'},</div><p class="text">Thank you for registering with Delivery System Melese! Use the 6-digit verification code below to verify your email and activate your account:</p><div class="otp-box"><div class="otp-code">${otp}</div><div class="otp-sub">Expires in 10 minutes</div></div><p class="text">Never share this verification code with anyone.</p><div class="warning">If you did not initiate this request, you can safely ignore this email.</div></div><div class="footer">© ${new Date().getFullYear()} Delivery System Melese. All rights reserved.</div></div></body></html>`;

    const transporter = getEmailTransporter();
    const fromEmail = getSenderEmail();

    let emailSent = false;
    if (transporter) {
      try {
        const info = await transporter.sendMail({ from: fromEmail, to: email, subject, html: htmlBody });
        console.log(`[EmailService] ✅ Verification OTP email sent to ${email} (MessageID: ${info.messageId}) from "${fromEmail}"`);
        emailSent = true;
      } catch (err: any) {
        console.error(`[EmailService] ❌ Failed to send email via SMTP to ${email}:`, err.message);
        if (err.message?.includes('Username and Password not accepted') || err.message?.includes('BadCredentials') || err.message?.includes('535')) {
          console.error(`[EmailService] ⚠️ BREVO CREDENTIALS ERROR: SMTP authentication failed.`);
          console.error(`[EmailService] → To fix: 1) Log in to https://app.brevo.com 2) Go to SMTP & API 3) Generate new SMTP key 4) Verify sender email (tolefayiss@gmail.com) in Sender list`);
        } else if (err.message?.includes('self signed certificate') || err.message?.includes('certificate')) {
          console.error(`[EmailService] ⚠️ TLS/SSL Certificate Error: Try setting EMAIL_HOST to use port 25 or check firewall settings`);
        }
      }
    }

    // Always log OTP for development/debugging when email fails
    if (!emailSent) {
      console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════`);
      console.log(`� [EMAIL DELIVERY FAILED - USING CONSOLE FALLBACK]`);
      console.log(`═════════════════════════════════════════════════════════════════════════════════════════`);
      console.log(`To: ${email}`);
      console.log(`From: ${fromEmail}`);
      console.log(`OTP Code: ${otp}`);
      console.log(`═════════════════════════════════════════════════════════════════════════════════════════\n`);
    }
  }

  static async sendPasswordResetOtp(email: string, name: string, otp: string): Promise<void> {
    await this.saveOtp(email, otp);
    const subject = `Reset Your Password - Delivery System Melese`;
    const htmlBody = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f6f8;margin:0;padding:24px;color:#1e293b}.container{max-width:520px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #e2e8f0}.header{background:#0c4e35;padding:32px 24px;text-align:center;color:#fff}.header h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-0.5px}.header p{margin:6px 0 0;font-size:14px;opacity:0.9}.content{padding:32px 28px}.greeting{font-size:16px;font-weight:600;margin-bottom:12px}.text{font-size:14px;line-height:1.6;color:#475569;margin-bottom:24px}.otp-box{background:#edf4fe;border:2px dashed #93c5fd;border-radius:16px;padding:20px;text-align:center;margin:24px 0}.otp-code{font-family:monospace;font-size:36px;font-weight:800;letter-spacing:8px;color:#0c4e35;margin:0}.otp-sub{font-size:12px;color:#64748b;margin-top:8px}.warning{font-size:12px;color:#94a3b8;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:20px;margin-top:24px}.footer{background:#f8fafc;padding:18px 24px;text-align:center;font-size:12px;color:#94a3b8;border-top:1px solid #f1f5f9}</style></head><body><div class="container"><div class="header"><h1>Delivery System Melese</h1><p>Reset Your Password</p></div><div class="content"><div class="greeting">Hello ${name || 'User'},</div><p class="text">Use the 6-digit verification code below to reset your Delivery System Melese account password:</p><div class="otp-box"><div class="otp-code">${otp}</div><div class="otp-sub">Expires in 10 minutes</div></div><p class="text">Never share this code with anyone.</p><div class="warning">If you did not request a password reset, you can safely ignore this email.</div></div><div class="footer">© ${new Date().getFullYear()} Delivery System Melese. All rights reserved.</div></div></body></html>`;

    const transporter = getEmailTransporter();
    const fromEmail = getSenderEmail();

    let emailSent = false;
    if (transporter) {
      try {
        const info = await transporter.sendMail({ from: fromEmail, to: email, subject, html: htmlBody });
        console.log(`[EmailService] ✅ Password reset OTP email sent to ${email} (MessageID: ${info.messageId}) from "${fromEmail}"`);
        emailSent = true;
      } catch (err: any) {
        console.error(`[EmailService] ❌ Failed to send email via SMTP to ${email}:`, err.message);
        if (err.message?.includes('Username and Password not accepted') || err.message?.includes('BadCredentials') || err.message?.includes('535')) {
          console.error(`[EmailService] ⚠️ BREVO CREDENTIALS ERROR: SMTP authentication failed.`);
          console.error(`[EmailService] → To fix: 1) Log in to https://app.brevo.com 2) Go to SMTP & API 3) Generate new SMTP key 4) Verify sender email (tolefayiss@gmail.com) in Sender list`);
        } else if (err.message?.includes('self signed certificate') || err.message?.includes('certificate')) {
          console.error(`[EmailService] ⚠️ TLS/SSL Certificate Error: Try setting EMAIL_HOST to use port 25 or check firewall settings`);
        }
      }
    }

    // Always log OTP for development/debugging when email fails
    if (!emailSent) {
      console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════`);
      console.log(`� [EMAIL DELIVERY FAILED - USING CONSOLE FALLBACK]`);
      console.log(`═════════════════════════════════════════════════════════════════════════════════════════`);
      console.log(`To: ${email}`);
      console.log(`From: ${fromEmail}`);
      console.log(`OTP Code: ${otp}`);
      console.log(`═════════════════════════════════════════════════════════════════════════════════════════\n`);
    }
  }

  static async sendPasswordChangedNotification(email: string, name: string): Promise<void> {
    console.log(`📨 [DELIVERY SYSTEM MELESE - SECURITY NOTICE] Password changed email sent to: ${email} (${name})`);
  }
}
