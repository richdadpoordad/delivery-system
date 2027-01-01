import dotenv from 'dotenv';
import path from 'path';

// ── Unified Root .env Resolution ──────────────────────────────────────────────
// The single source of truth for the entire project is the root .env file.
const projectRootEnv = path.resolve(__dirname, '../../../.env');
const cwdRootEnv = path.resolve(process.cwd(), '../.env');
const cwdEnv = path.resolve(process.cwd(), '.env');

// Load local fallback first, then let the unified root .env take precedence
dotenv.config({ path: cwdEnv });
dotenv.config({ path: cwdRootEnv, override: true });
dotenv.config({ path: projectRootEnv, override: true });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${key}. Please configure it in your .env file.`);
  }
  return value;
}

/** Parse a JWT-style duration (e.g. "30s", "5m", "24h", "7d") into seconds. */
function durationToSeconds(value: string): number | null {
  const match = /^(\d+)\s*([smhd])$/i.exec(value.trim());
  if (!match) return null;
  const amount = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multiplier = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
  return amount * multiplier;
}

/**
 * Never let an access token expire in a minute or two. A short-lived token
 * causes the browser to be logged out while the tab is still open, because the
 * client refresh cycle cannot keep up. Enforce a sane minimum lifetime.
 */
function safeTokenTtl(value: string | undefined, fallback: string, minSeconds: number): string {
  const candidate = (value || fallback).trim();
  const seconds = durationToSeconds(candidate);
  if (seconds === null) return candidate;
  return seconds < minSeconds ? fallback : candidate;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '4000', 10),

  DATABASE_URL: requireEnv('DATABASE_URL'),
  REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',

  JWT_SECRET: requireEnv('JWT_SECRET'),
  // Enforce at least a 24h access token and a 7d refresh token. Short TTLs are
  // ignored so an open tab is never dumped back to /login after idle time.
  JWT_EXPIRES_IN: safeTokenTtl(process.env.JWT_EXPIRES_IN, '24h', 24 * 3600),
  REFRESH_TOKEN_SECRET: requireEnv('REFRESH_TOKEN_SECRET'),
  REFRESH_TOKEN_EXPIRES_IN: safeTokenTtl(process.env.REFRESH_TOKEN_EXPIRES_IN, '30d', 7 * 86400),

  // Twilio SMS (optional - for international SMS)
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ?? '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ?? '',
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER ?? '',

  // Geez SMS (Ethio Telecom - for Ethiopian local SMS)
  GEEZ_SMS_TOKEN: process.env.GEEZ_SMS_TOKEN ?? '',
  GEEZ_SMS_SENDER_ID: process.env.GEEZ_SMS_SENDER_ID ?? 'BerryDelivery',
  ETHIO_TELECOM_SMS_API_KEY: process.env.ETHIO_TELECOM_SMS_API_KEY ?? '',

  OTP_EXPIRES_IN_SECONDS: parseInt(process.env.OTP_EXPIRES_IN_SECONDS ?? '600', 10),
  OTP_SECRET: process.env.OTP_SECRET ?? '',

  // ── PII at-rest protection (vendor Fayda data) ─────────────────────────────
  // 64 hex chars = 32 bytes AES-256-GCM key. Never logged, never returned by an API.
  PII_ENCRYPTION_KEY: process.env.PII_ENCRYPTION_KEY ?? '',
  // Private directory for encrypted ID scans. Relative paths resolve from backend/.
  PII_STORAGE_DIR: process.env.PII_STORAGE_DIR ?? 'storage/pii',

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? '',

  // Email Configuration - Brevo (Primary, free) & Resend (Fallback)
  BREVO_API_KEY: process.env.BREVO_API_KEY ?? '',
  BREVO_FROM_EMAIL: process.env.BREVO_FROM_EMAIL ?? process.env.BREVO_SENDER_EMAIL ?? '',
  BREVO_FROM_NAME: process.env.BREVO_FROM_NAME ?? process.env.BREVO_SENDER_NAME ?? 'Smart Delivery System',
  BREVO_SMTP_SERVER: process.env.BREVO_SMTP_SERVER ?? 'smtp-relay.brevo.com',
  BREVO_SMTP_PORT: parseInt(process.env.BREVO_SMTP_PORT ?? '587', 10),
  BREVO_SMTP_USER: process.env.BREVO_SMTP_USER ?? process.env.BREVO_USER ?? '',
  BREVO_SMTP_KEY: process.env.BREVO_SMTP_KEY ?? '',
  RESEND_API_KEY: process.env.RESEND_API_KEY ?? '',
  EMAIL_FROM: process.env.EMAIL_FROM ?? 'Berry Delivery <onboarding@resend.dev>',

  CHAPA_SECRET_KEY: process.env.CHAPA_SECRET_KEY ?? '',
  CHAPA_WEBHOOK_SECRET: process.env.CHAPA_WEBHOOK_SECRET ?? '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? '',
  TELEBIRR_APP_ID: process.env.TELEBIRR_APP_ID ?? '',
  TELEBIRR_APP_KEY: process.env.TELEBIRR_APP_KEY ?? '',
  TELEBIRR_SHORT_CODE: process.env.TELEBIRR_SHORT_CODE ?? '',
  CBE_MERCHANT_ID: process.env.CBE_MERCHANT_ID ?? '',
  CBE_API_KEY: process.env.CBE_API_KEY ?? '',

  // Safaricom M-Pesa Daraja (STK Push)
  MPESA_ENV: (process.env.MPESA_ENV === 'production' ? 'production' : 'sandbox') as 'sandbox' | 'production',
  MPESA_REQUIRE_CONFIG: process.env.MPESA_REQUIRE_CONFIG === 'true',
  MPESA_CONSUMER_KEY: process.env.MPESA_CONSUMER_KEY ?? '',
  MPESA_CONSUMER_SECRET: process.env.MPESA_CONSUMER_SECRET ?? '',
  MPESA_SHORTCODE: process.env.MPESA_SHORTCODE ?? '',
  MPESA_PASSKEY: process.env.MPESA_PASSKEY ?? '',
  MPESA_ACCOUNT_TYPE: (process.env.MPESA_ACCOUNT_TYPE === 'TILL' ? 'TILL' : 'PAYBILL') as 'PAYBILL' | 'TILL',
  MPESA_PARTY_B: process.env.MPESA_PARTY_B ?? '',
  MPESA_CALLBACK_URL: process.env.MPESA_CALLBACK_URL ?? '',
  MPESA_CALLBACK_SECRET: process.env.MPESA_CALLBACK_SECRET ?? '',
  MPESA_ALLOW_LOCALHOST_CALLBACK: process.env.MPESA_ALLOW_LOCALHOST_CALLBACK === 'true',

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? '',

  PIXABAY_API_KEY: process.env.PIXABAY_API_KEY ?? '',

  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3001',
  WEBHOOK_BASE_URL: process.env.WEBHOOK_BASE_URL ?? 'http://localhost:4000',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? '',

  // AI Configuration
  AI_PROVIDER: (process.env.AI_PROVIDER ?? (process.env.GROQ_API_KEY ? 'groq' : 'openai')) as 'groq' | 'openai' | 'anthropic',
  GROQ_API_KEY: process.env.GROQ_API_KEY ?? '',
  GROQ_MODEL: process.env.GROQ_MODEL ?? 'openai/gpt-oss-120b',
  GROQ_TIMEOUT_MS: parseInt(process.env.GROQ_TIMEOUT_MS ?? '25000', 10),
  GROQ_MAX_TOKENS: parseInt(process.env.GROQ_MAX_TOKENS ?? '2048', 10),
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? '',
  OPENAI_CHAT_MODEL: process.env.OPENAI_CHAT_MODEL ?? 'gpt-4o-mini',
  OPENAI_EMBEDDING_MODEL: process.env.OPENAI_EMBEDDING_MODEL ?? 'text-embedding-3-small',
  AI_EMBEDDING_PROVIDER: (process.env.AI_EMBEDDING_PROVIDER ?? 'jina') as 'jina' | 'openai_compatible' | 'local_hybrid',
  AI_EMBEDDING_API_KEY: process.env.AI_EMBEDDING_API_KEY ?? '',
  AI_EMBEDDING_MODEL: process.env.AI_EMBEDDING_MODEL ?? 'jina-embeddings-v5-text-small',
  AI_EMBEDDING_BASE_URL: process.env.AI_EMBEDDING_BASE_URL ?? 'https://api.jina.ai/v1/embeddings',
  AI_EMBEDDING_DIMENSIONS: parseInt(process.env.AI_EMBEDDING_DIMENSIONS ?? '384', 10),
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ?? '',
  ANTHROPIC_CHAT_MODEL: process.env.ANTHROPIC_CHAT_MODEL ?? 'claude-3-5-haiku-20241022',
  AI_MAX_TOKENS: parseInt(process.env.AI_MAX_TOKENS ?? '1000', 10),
  AI_TIMEOUT_MS: parseInt(process.env.AI_TIMEOUT_MS ?? '30000', 10),
  AI_USER_MONTHLY_BUDGET: parseFloat(process.env.AI_USER_MONTHLY_BUDGET ?? '10.0'),
  AI_MODERATION_ENABLED: process.env.AI_MODERATION_ENABLED === 'true',
  AI_CHATBOT_ENABLED: process.env.AI_CHATBOT_ENABLED !== 'false',
  AI_SEMANTIC_SEARCH_ENABLED: process.env.AI_SEMANTIC_SEARCH_ENABLED !== 'false',
  AI_RECOMMENDATIONS_ENABLED: process.env.AI_RECOMMENDATIONS_ENABLED !== 'false',
  AI_SENTIMENT_ANALYSIS_ENABLED: process.env.AI_SENTIMENT_ANALYSIS_ENABLED !== 'false',

  // AI Automation & Real-Time Streaming
  AI_AUTOMATION_ENABLED: process.env.AI_AUTOMATION_ENABLED !== 'false',
  AUTOMATION_TEST_MODE: process.env.AUTOMATION_TEST_MODE !== 'false',
  AUTOMATION_DISPATCH_ACCEPT_TIMEOUT_SECONDS: parseInt(process.env.AUTOMATION_DISPATCH_ACCEPT_TIMEOUT_SECONDS ?? '60', 10),
  AUTOMATION_DELAY_THRESHOLD_MINUTES: parseInt(process.env.AUTOMATION_DELAY_THRESHOLD_MINUTES ?? '10', 10),
  REALTIME_HEARTBEAT_INTERVAL_MS: parseInt(process.env.REALTIME_HEARTBEAT_INTERVAL_MS ?? '25000', 10),
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
} as const;
