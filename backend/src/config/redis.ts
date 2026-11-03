import Redis from 'ioredis';
import { env } from './env';

let isRedisAvailable = false;
let hasLoggedOffline = false;

// Create Redis instance with bounded retry so it doesn't loop infinitely when Redis isn't running locally
export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  connectTimeout: 2000,
  enableOfflineQueue: false,
  retryStrategy: (times) => {
    // Only retry up to 2 times, then stop to prevent console spam
    if (times > 2) {
      return null; // Stop retrying
    }
    return 1000;
  },
});

redis.on('connect', () => {
  isRedisAvailable = true;
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  // Only log once to keep console clean when running without local Redis
  if (!hasLoggedOffline && !isRedisAvailable) {
    hasLoggedOffline = true;
    console.log('ℹ️ Redis offline on localhost:6379 — using in-memory OTP cache (normal for local dev)');
  }
});

export async function connectRedis(): Promise<void> {
  // Skip attempting connection if REDIS_URL is not configured or disabled
  if (!env.REDIS_URL || env.REDIS_URL === 'none') {
    console.log('ℹ️ Redis not configured — using fast in-memory OTP cache');
    return;
  }

  try {
    await redis.connect();
  } catch (err: any) {
    if (!hasLoggedOffline) {
      hasLoggedOffline = true;
      console.log('ℹ️ Redis offline on localhost:6379 — using in-memory OTP cache (normal for local dev)');
    }
    // Prevent unhandled rejection and stop background reconnect loops
    try {
      redis.disconnect(false);
    } catch {}
  }
}
