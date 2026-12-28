"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

const warmedRoutes = new Set<string>();
let queueRunning = false;
const pendingQueue: string[] = [];

async function drainWarmQueue() {
  if (queueRunning || typeof window === "undefined") return;
  queueRunning = true;
  try {
    while (pendingQueue.length > 0) {
      const batch = pendingQueue.splice(0, 3).filter((href) => {
        if (warmedRoutes.has(href)) return false;
        warmedRoutes.add(href);
        return true;
      });
      if (batch.length > 0) {
        await Promise.allSettled(
          batch.map((href) =>
            fetch(href, {
              method: "GET",
              credentials: "include",
              headers: { Purpose: "prefetch" },
            }).catch(() => undefined),
          ),
        );
      }
      if (pendingQueue.length > 0) {
        await new Promise((r) => setTimeout(r, 20));
      }
    }
  } finally {
    queueRunning = false;
  }
}

/**
 * Prefetches routes via Next.js router AND, in development mode (where
 * router.prefetch is a no-op), warms the route compilation once per session
 * in the background so sidebar clicks open immediately.
 */
export function prewarmRoutes(
  router: AppRouterInstance,
  routes: string[],
  currentPath?: string,
): void {
  if (typeof window === "undefined") return;
  for (const href of routes) {
    if (!href || href === currentPath) continue;
    try {
      router.prefetch(href);
    } catch {}
    if (process.env.NODE_ENV === "development" && !warmedRoutes.has(href) && !pendingQueue.includes(href)) {
      pendingQueue.push(href);
    }
  }
  if (pendingQueue.length > 0) {
    void drainWarmQueue();
  }
}
