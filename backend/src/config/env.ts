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

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '4000', 10),

  DATABASE_URL: requireEnv('DATABASE_URL'),
  REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',

  JWT_SECRET: requireEnv('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  REFRESH_TOKEN_SECRET: requireEnv('REFRESH_TOKEN_SECRET'),
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN ?? '30d',

  // Twilio SMS (optional - for international SMS)
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ?? '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ?? '',
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER ?? '',

  // Geez SMS (Ethio Telecom - for Ethiopian local SMS)
  GEEZ_SMS_TOKEN: process.env.GEEZ_SMS_TOKEN ?? '',
  GEEZ_SMS_SENDER_ID: process.env.GEEZ_SMS_SENDER_ID ?? 'BerryDelivery',
  ETHIO_TELECOM_SMS_API_KEY: process.env.ETHIO_TELECOM_SMS_API_KEY ?? '',

  OTP_EXPIRES_IN_SECONDS: parseInt(process.env.OTP_EXPIRES_IN_SECONDS ?? '300', 10),

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? '',

  // Email Configuration (support HTTPS APIs + SMTP)
  BREVO_API_KEY: process.env.BREVO_API_KEY ?? '',
  RESEND_API_KEY: process.env.RESEND_API_KEY ?? '',
  EMAIL_HOST: process.env.EMAIL_HOST ?? process.env.BREVO_SMTP_SERVER ?? '',
  EMAIL_PORT: process.env.EMAIL_PORT ?? process.env.BREVO_SMTP_PORT ?? '587',
  EMAIL_USER: process.env.EMAIL_USER ?? process.env.BREVO_USER ?? '',
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD ?? process.env.BREVO_SMTP_KEY ?? '',
  EMAIL_FROM: process.env.EMAIL_FROM ?? process.env.BREVO_SENDER_NAME ?? 'Berry Delivery <noreply@berrydelivery.com>',

  CHAPA_SECRET_KEY: process.env.CHAPA_SECRET_KEY ?? '',
  CHAPA_WEBHOOK_SECRET: process.env.CHAPA_WEBHOOK_SECRET ?? '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? '',
  TELEBIRR_APP_ID: process.env.TELEBIRR_APP_ID ?? '',
  TELEBIRR_APP_KEY: process.env.TELEBIRR_APP_KEY ?? '',
  TELEBIRR_SHORT_CODE: process.env.TELEBIRR_SHORT_CODE ?? '',
  CBE_MERCHANT_ID: process.env.CBE_MERCHANT_ID ?? '',
  CBE_API_KEY: process.env.CBE_API_KEY ?? '',

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? '',

  PIXABAY_API_KEY: process.env.PIXABAY_API_KEY ?? '',

  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3001',
  WEBHOOK_BASE_URL: process.env.WEBHOOK_BASE_URL ?? 'http://localhost:4000',

  // AI Configuration
  AI_PROVIDER: (process.env.AI_PROVIDER ?? 'openai') as 'openai' | 'anthropic',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? '',
  OPENAI_CHAT_MODEL: process.env.OPENAI_CHAT_MODEL ?? 'gpt-4o-mini',
  OPENAI_EMBEDDING_MODEL: process.env.OPENAI_EMBEDDING_MODEL ?? 'text-embedding-3-small',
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
} as const;
