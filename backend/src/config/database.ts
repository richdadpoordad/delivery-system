import { PrismaClient } from '@prisma/client';
import { env } from './env';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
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
