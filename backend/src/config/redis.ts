import Redis from 'ioredis';
import { env } from './env';

let isRedisAvailable = false;
let hasLoggedOffline = false;

// Create Redis instance with lazyConnect and no infinite background retry
export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 0,
  connectTimeout: 1500,
  enableOfflineQueue: false,
  autoResubscribe: false,
  autoResendUnfulfilledCommands: false,
  retryStrategy: () => null, // Stop retrying if Redis is not running
});

// Suppress unhandled EventEmitter errors when Redis is not running locally
redis.on('error', (_err) => {
  if (!hasLoggedOffline && !isRedisAvailable) {
    hasLoggedOffline = true;
    console.log('ℹ️ Redis offline on localhost:6379 — using in-memory fallback (normal for local dev)');
  }
});

redis.on('connect', () => {
  isRedisAvailable = true;
  console.log('✅ Redis connected');
});

export function getIsRedisAvailable(): boolean {
  return isRedisAvailable;
}

export async function connectRedis(): Promise<boolean> {
  if (!env.REDIS_URL || env.REDIS_URL === 'none') {
    return false;
  }

  try {
    await redis.connect();
    isRedisAvailable = true;
    return true;
  } catch (err: any) {
    isRedisAvailable = false;
    if (!hasLoggedOffline) {
      hasLoggedOffline = true;
      console.log('ℹ️ Redis offline on localhost:6379 — using in-memory fallback (normal for local dev)');
    }
    try {
      redis.disconnect(false);
    } catch {}
    return false;
  }
}
