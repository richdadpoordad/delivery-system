import { PrismaClient } from '@prisma/client';
import { env } from './env';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Optimizes the PostgreSQL database URL for Neon serverless & PgBouncer pooling:
 * - Removes `channel_binding=require` (which causes PgBouncer to drop connections with Closed error)
 * - Adds `pgbouncer=true` for pooled endpoints (disables prepared statements)
 * - Sets connection & pool timeouts to handle cold-starts
 * - Sets connection_limit to prevent stale idle sockets
 */
function getOptimizedDatabaseUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);

    // Remove incompatible channel_binding for Neon connection poolers
    url.searchParams.delete('channel_binding');

    // Check if using local database (localhost, 127.0.0.1, or local IP ranges)
    const isLocal = url.hostname === 'localhost' ||
                    url.hostname === '127.0.0.1' ||
                    url.hostname.startsWith('192.168.') ||
                    url.hostname.startsWith('10.') ||
                    url.hostname.includes('.local');

    // Set SSL mode based on database type
    if (isLocal) {
      // Local databases typically don't support TLS
      url.searchParams.set('sslmode', 'disable');
    } else if (!url.searchParams.has('sslmode')) {
      // Cloud databases (Neon, etc.) require SSL
      url.searchParams.set('sslmode', 'require');
    }

    // If using Neon pooler, add pgbouncer=true to disable prepared statements that cause connection drops
    if (url.hostname.includes('-pooler')) {
      url.searchParams.set('pgbouncer', 'true');
    }

    // Connection pool timeouts for serverless Neon compute
    if (!url.searchParams.has('connect_timeout')) {
      url.searchParams.set('connect_timeout', '30');
    }
    if (!url.searchParams.has('pool_timeout')) {
      url.searchParams.set('pool_timeout', '30');
    }
    // Limit idle socket count to prevent PgBouncer from dropping stale sockets
    if (!url.searchParams.has('connection_limit')) {
      url.searchParams.set('connection_limit', '10');
    }

    return url.toString();
  } catch {
    return rawUrl;
  }
}

const dbUrl = getOptimizedDatabaseUrl(env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: dbUrl,
      },
    },
    errorFormat: 'minimal',
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Connect to Neon with retry logic to gracefully handle Neon compute cold starts / idle wake-up.
 */
export async function connectDB(maxRetries = 3, retryDelayMs = 2000): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await prisma.$connect();
      // Execute a quick warm-up query to wake up Neon compute
      await prisma.$queryRaw`SELECT 1`;
      console.log('✅ Neon PostgreSQL database connected');
      return;
    } catch (err: any) {
      if (attempt < maxRetries) {
        console.log(`⏳ Waking up Neon database (attempt ${attempt}/${maxRetries})...`);
        await new Promise((res) => setTimeout(res, retryDelayMs));
      } else {
        console.warn('⚠️ Neon database connection deferred (resilient fallback active):', err.message);
      }
    }
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await prisma.$disconnect();
    console.log('🔌 Database disconnected');
  } catch {}
}
