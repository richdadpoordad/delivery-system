import { redis, getIsRedisAvailable } from '../config/redis';

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const l1 = new Map<string, CacheEntry<unknown>>();
const MAX_L1_ENTRIES = 500;

function evictIfNeeded() {
  if (l1.size < MAX_L1_ENTRIES) return;
  const now = Date.now();
  for (const [k, v] of l1.entries()) {
    if (v.expiresAt <= now) l1.delete(k);
  }
  if (l1.size >= MAX_L1_ENTRIES) {
    const oldestKey = l1.keys().next().value;
    if (oldestKey) l1.delete(oldestKey);
  }
}

/**
 * 2-tier cache (L1 in-memory + L2 Redis) for fast read endpoints.
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const hit = l1.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  if (getIsRedisAvailable() && redis.status === 'ready') {
    try {
      const raw = await redis.get(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw) as T;
        evictIfNeeded();
        l1.set(key, { value: parsed, expiresAt: now + ttlSeconds * 1000 });
        return parsed;
      }
    } catch {
      // Fall through to fetcher on Redis read error
    }
  }

  const value = await fetcher();
  evictIfNeeded();
  l1.set(key, { value, expiresAt: now + ttlSeconds * 1000 });

  if (getIsRedisAvailable() && redis.status === 'ready') {
    redis.set(key, JSON.stringify(value), 'EX', ttlSeconds).catch(() => {});
  }

  return value;
}

/**
 * Invalidate cached entries matching a prefix in L1 (and Redis if connected).
 */
export async function invalidateCachePrefix(prefix: string): Promise<void> {
  for (const k of l1.keys()) {
    if (k.startsWith(prefix)) l1.delete(k);
  }

  if (getIsRedisAvailable() && redis.status === 'ready') {
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch {
      // Best-effort cache invalidation
    }
  }
}
