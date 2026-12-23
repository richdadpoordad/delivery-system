"use client";

const memCache = new Map<string, { data: unknown; at: number }>();

/**
 * Instant stale-while-revalidate cache (in-memory + sessionStorage)
 * so sidebar navigation across dashboard pages renders immediately.
 */
export function readFastCache<T>(key: string, maxAgeMs = 5 * 60_000): T | null {
  const now = Date.now();
  const mem = memCache.get(key);
  if (mem && now - mem.at <= maxAgeMs) {
    return mem.data as T;
  }
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: T; at: number };
    if (parsed && typeof parsed.at === "number" && now - parsed.at <= maxAgeMs) {
      memCache.set(key, parsed);
      return parsed.data;
    }
  } catch {}
  return null;
}

export function writeFastCache<T>(key: string, data: T): void {
  const entry = { data, at: Date.now() };
  memCache.set(key, entry);
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {}
}
