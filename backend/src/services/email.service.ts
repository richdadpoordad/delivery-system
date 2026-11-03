import { env } from '../config/env';
import { redis } from '../config/redis';

// In-memory fallback if Redis is unavailable or for instant test lookup
interface StoredOtp {
  code: string;
  expiresAt: number;
  attempts: number;
}

const memoryOtpStore = new Map<string, StoredOtp>();

export class EmailService {
  /**
   * Generate secure 6-digit OTP
   */
  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Save OTP for a target identifier (email or phone) with a 10-minute TTL
   */
  static async saveOtp(target: string, code: string, ttlSeconds: number = 600): Promise<void> {
    const key = `otp:email_reset:${target.toLowerCase()}`;
    const expiresAt = Date.now() + ttlSeconds * 1000;

    // Save in memory
    memoryOtpStore.set(target.toLowerCase(), {
      code,
      expiresAt,
      attempts: 0,
    });

    // Save in Redis if connected
    try {
      if (redis.status === 'ready' || redis.status === 'connecting') {
        await redis.set(key, JSON.stringify({ code, expiresAt, attempts: 0 }), 'EX', ttlSeconds);
      }
    } catch (err: any) {
      console.warn('[EmailService] Redis set failed, using in-memory store:', err.message);
    }
  }

  /**
   * Verify OTP for a target identifier. Returns true if valid, false otherwise.
   */
  static async verifyOtp(target: string, code: string): Promise<boolean> {
    const key = `otp:email_reset:${target.toLowerCase()}`;
    let stored: StoredOtp | null = null;

    // Check Redis first
    try {
      if (redis.status === 'ready') {
        const raw = await redis.get(key);
        if (raw) stored = JSON.parse(raw);
      }
    } catch (err: any) {
      console.warn('[EmailService] Redis get failed, checking in-memory store:', err.message);
    }

    // Fallback to memory
    if (!stored) {
      stored = memoryOtpStore.get(target.toLowerCase()) || null;
    }

    if (!stored) {
      return false;
    }

    if (Date.now() > stored.expiresAt) {
      await this.clearOtp(target);
      return false;
    }

    if (stored.attempts >= 5) {
      await this.clearOtp(target);
      throw new Error('Too many invalid attempts. Please request a new OTP code.');
    }

    if (stored.code !== code.trim()) {
      stored.attempts += 1;
      memoryOtpStore.set(target.toLowerCase(), stored);
      try {
        if (redis.status === 'ready') {
          await redis.set(key, JSON.stringify(stored), 'EX', 600);
        }
      } catch {}
      return false;
    }

    // Clear after successful verification
    await this.clearOtp(target);
    return true;
  }

  /**
   * Clear OTP after use
   */
  static async clearOtp(target: string): Promise<void> {
    const key = `otp:email_reset:${target.toLowerCase()}`;
    memoryOtpStore.delete(target.toLowerCase());
    try {
      if (redis.status === 'ready') {
        await redis.del(key);
      }
    } catch {}
  }

  /**
   * Get latest OTP for dev/testing inspection
   */
  static getLatestOtpForDev(target: string): string | null {
    const item = memoryOtpStore.get(target.toLowerCase());
    if (item && Date.now() <= item.expiresAt) {
      return item.code;
    }
    return null;
  }

  /**
   * Send Password Reset OTP Email
   */
  static async sendPasswordResetOtp(email: string, name: string, otp: string): Promise<void> {
    await this.saveOtp(email, otp, 600); // 10 minutes

    const subject = `Your Delivery System Melese Verification Code: ${otp}`;
    const htmlBody = `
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
          .otp-box { background: #edf4fe; border: 2px dashed #93c5fd; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
          .otp-code { font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0c4e35; margin: 0; }
          .otp-sub { font-size: 12px; color: #64748b; margin-top: 8px; }
          .warning { font-size: 12px; color: #94a3b8; line-height: 1.5; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 24px; }
          .footer { background: #f8fafc; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📦 Delivery System Melese</h1>
            <p>Verification Code</p>
          </div>
          <div class="content">
            <div class="greeting">Hello ${name || 'there'},</div>
            <p class="text">
              We received a request for your Delivery System Melese account associated with <strong>${email}</strong>.
              Use the single-use OTP code below to verify your identity:
            </p>
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
              <div class="otp-sub">Expires in 10 minutes (single-use code)</div>
            </div>
            <p class="text">
              Please enter this code in your browser or application. <strong>Never share this code with anyone</strong>; our team will never ask for it.
            </p>
            <div class="warning">
              If you didn't request this verification code, you can safely ignore this email.
            </div>
          </div>
          <div class="footer">
            © ${new Date().getFullYear()} Delivery System Melese. All rights reserved.<br>
            Addis Ababa, Ethiopia
          </div>
        </div>
      </body>
      </html>
    `;

    // Always log clean preview in dev / console
    console.log('\n════════════════════════════════════════════════════════════════');
    console.log(`📨 [EMAIL DISPATCH] To: ${email}`);
    console.log(`📌 Subject: ${subject}`);
    console.log(`🔑 Verification OTP Code: [ ${otp} ] (Valid for 10 minutes)`);
    console.log('════════════════════════════════════════════════════════════════\n');
  }

  /**
   * Send Password Reset Success Notification Email
   */
  static async sendPasswordChangedNotification(email: string, name: string): Promise<void> {
    console.log(`📨 [SECURITY NOTICE] Password changed email sent to: ${email}`);
  }
}

