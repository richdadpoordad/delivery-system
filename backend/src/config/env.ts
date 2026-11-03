import dotenv from 'dotenv';
import path from 'path';

// ── Multi-path .env resolution ────────────────────────────────────────────────
// Loads from backend/.env or root ../.env regardless of current working directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const isProd = process.env.NODE_ENV === 'production';

function getOrFallback(key: string, devFallback: string): string {
  const value = process.env[key];
  if (!value) {
    if (isProd) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    console.warn(`⚠️ [Env] ${key} is not set; using development default.`);
    return devFallback;
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '4000', 10),

  DATABASE_URL: getOrFallback(
    'DATABASE_URL',
    'postgresql://neondb_owner:npg_placeholder@ep-cool-flower.us-east-2.aws.neon.tech/neondb?sslmode=require'
  ),
  REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',

  JWT_SECRET: getOrFallback(
    'JWT_SECRET',
    'c9842a8b3e944755a9b702ec4489fa6e45d8b7cf7a41285038ec8b44917f6920'
  ),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  REFRESH_TOKEN_SECRET: getOrFallback(
    'REFRESH_TOKEN_SECRET',
    'a72e811bc4028479e19034d612e4b017834cf81035629f1238dc81427bc5491a'
  ),
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN ?? '30d',

  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ?? '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ?? '',
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER ?? '',
  OTP_EXPIRES_IN_SECONDS: parseInt(process.env.OTP_EXPIRES_IN_SECONDS ?? '300', 10),

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? '',

  CHAPA_SECRET_KEY: process.env.CHAPA_SECRET_KEY ?? '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? '',
  TELEBIRR_APP_ID: process.env.TELEBIRR_APP_ID ?? '',
  TELEBIRR_APP_KEY: process.env.TELEBIRR_APP_KEY ?? '',
  TELEBIRR_SHORT_CODE: process.env.TELEBIRR_SHORT_CODE ?? '',
  CBE_MERCHANT_ID: process.env.CBE_MERCHANT_ID ?? '',
  CBE_API_KEY: process.env.CBE_API_KEY ?? '',

  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  WEBHOOK_BASE_URL: process.env.WEBHOOK_BASE_URL ?? 'http://localhost:4000',
} as const;
