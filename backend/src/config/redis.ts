import Redis from 'ioredis';
import { env } from './env';

let isRedisAvailable = false;
let hasLoggedOffline = false;

function normalizeRedisUrl(input: string): string {
  let trimmed = (input || '').trim();
  if (!trimmed || trimmed === 'none') return '';
  // Handle accidentally pasted CLI commands like: redis-cli --tls -u redis://...
  const urlMatch = trimmed.match(/rediss?:\/\/\S+/);
  if (urlMatch) {
    const usesTlsFlag = /--tls\b/i.test(trimmed);
    trimmed = urlMatch[0];
    if (usesTlsFlag && trimmed.startsWith('redis://')) {
      trimmed = 'rediss://' + trimmed.slice('redis://'.length);
    }
  }
  try {
    new URL(trimmed);
    return trimmed;
  } catch {
    return '';
  }
}

const rawRedisUrl = normalizeRedisUrl(env.REDIS_URL);
const isRedisConfigured = Boolean(rawRedisUrl);
const isProduction = env.NODE_ENV === 'production';
const useTls = rawRedisUrl.startsWith('rediss://');

function sanitizedRedisTarget(): string {
  try {
    const u = new URL(rawRedisUrl || 'redis://localhost:6379');
    return `${u.hostname}:${u.port || '6379'}`;
  } catch {
    return 'localhost:6379';
  }
}

export const redis = new Redis(isRedisConfigured ? rawRedisUrl : 'redis://127.0.0.1:6379', {
  lazyConnect: true,
  maxRetriesPerRequest: isProduction && isRedisConfigured ? 3 : 0,
  connectTimeout: isProduction ? 5000 : 1500,
  enableOfflineQueue: false,
  autoResubscribe: isProduction && isRedisConfigured,
  autoResendUnfulfilledCommands: false,
  ...(useTls ? { tls: { rejectUnauthorized: false } } : {}),
  retryStrategy: (times) => {
    // In production with a configured REDIS_URL, retry with bounded backoff up to 10s
    if (isProduction && isRedisConfigured && times <= 10) {
      return Math.min(times * 500, 10_000);
    }
    return null;
  },
});

redis.on('error', () => {
  isRedisAvailable = false;
  if (!hasLoggedOffline) {
    hasLoggedOffline = true;
    console.log(`ℹ️ Redis offline on ${sanitizedRedisTarget()} — using in-memory fallback`);
  }
});

redis.on('ready', () => {
  isRedisAvailable = true;
  hasLoggedOffline = false;
  console.log(`✅ Redis connected (${sanitizedRedisTarget()})`);
});

redis.on('close', () => {
  isRedisAvailable = false;
});

redis.on('end', () => {
  isRedisAvailable = false;
});

export function getIsRedisAvailable(): boolean {
  return isRedisAvailable;
}

export async function connectRedis(): Promise<boolean> {
  if (!isRedisConfigured) {
    return false;
  }

  try {
    if (redis.status === 'wait') {
      await redis.connect();
    }
    await redis.ping();
    isRedisAvailable = true;
    return true;
  } catch {
    isRedisAvailable = false;
    if (!hasLoggedOffline) {
      hasLoggedOffline = true;
      console.log(`ℹ️ Redis offline on ${sanitizedRedisTarget()} — using in-memory fallback`);
    }
    if (!isProduction) {
      try {
        redis.disconnect(false);
      } catch {}
    }
    return false;
  }
}
