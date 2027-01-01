import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env';
import { connectDB, prisma } from './config/database';
import { connectRedis, redis } from './config/redis';
import { errorHandler } from './middlewares/errorHandler';
import favoritesRoutes from './modules/favorites/favorites.routes';
import reviewsRoutes from './modules/reviews/reviews.routes';
import walletRoutes from './modules/wallet/wallet.routes';
import realtimeRoutes from './modules/realtime/realtime.routes';
import { apiLimiter } from './middlewares/rateLimiter';
import { authenticate, authorize } from './middlewares/authenticate';
import { sessionMiddleware } from './middlewares/session';
import { apiMetricsMiddleware } from './middlewares/apiMetrics';
import { logger, createRequestLogger } from './utils/logger';
import { setupQueues } from './queues';
import { scheduleSessionCleanup } from './jobs/session-cleanup';
import { scheduleAIJobs } from './jobs/ai-background';
import { initializeWebSocket } from './lib/websocket';

// Route modules
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/catalog/product.routes';
import cartRoutes from './modules/cart/cart.routes';
import dispatchRoutes from './modules/dispatch/dispatch.routes';
import adminRoutes from './modules/admin/admin.routes';
import sessionRoutes from './modules/session/session.routes';
import driverRoutes from './modules/driver/driver.routes';
import trackingRoutes from './modules/tracking/tracking.routes';
import uploadRoutes from './modules/upload/upload.routes';
import vendorRoutes from './modules/vendor/vendor.routes';
import vendorPersonalInfoRoutes from './modules/vendor/vendor-personal-info.routes';
import messageRoutes from './modules/messages/messages.routes';
import addressRoutes from './modules/address/address.routes';
import notificationRoutes from './modules/notifications/notifications.routes';
import customerRoutes from './modules/customer/customer.routes';
import aiRoutes from './modules/ai/ai.routes';
import advancedAIRoutes from './modules/ai/advanced.routes';
import automationRoutes from './modules/automation/automation.routes';
import opsManagerRoutes from './modules/ops-manager/ops-manager.routes';
import { fraudCheckMiddleware } from './middlewares/fraudCheck';
import { createOrder, getOrder, listOrders, updateOrderStatus } from './modules/order/order.controller';
import { cancelStalePendingOrders } from './modules/order/order.service';
import { ensureConfiguredAdminAccount } from './modules/auth/auth.service';
import { chapaWebhook } from './modules/payment/webhook.controller';
import { initiatePayment } from './modules/payment/payment.gateway';

const app = express();
if (process.env.TRUST_PROXY === 'true' || env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}
const httpServer = http.createServer(app);
// Keep HTTP connections alive longer than upstream Render/Nginx timeouts to avoid cold TCP reconnects
httpServer.keepAliveTimeout = 65_000;
httpServer.headersTimeout = 66_000;

// ── Security & logging ───────────────────────────────────────────────────────
// Helmet defaults are fine; don't enforce Trusted Types CSP (it breaks third-party scripts/extensions).
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "require-trusted-types-for": null,
      "trusted-types": null,
    },
  },
}));
app.use(createRequestLogger());
app.use(apiMetricsMiddleware);

// ── CORS Configuration (Security Fix: Only allow configured origins) ─────
const allowedOrigins = Array.from(
  new Set(
    [
      'http://localhost:3001', // Development frontend
      env.FRONTEND_URL,
      ...env.ALLOWED_ORIGINS,
      'https://berry-delivery.vercel.app', // Production Vercel
    ].filter(Boolean) as string[],
  ),
);

// In production, use environment variable
if (process.env.NODE_ENV === 'production') {
  // FRONTEND_URL should be set in production environment
  if (process.env.FRONTEND_URL) {
    console.log(`[CORS] Production frontend URL: ${process.env.FRONTEND_URL}`);
  }
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without origin (like mobile apps, Postman)
      if (!origin) return callback(null, true);

      // Security fix: Exact match only, no wildcards
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Log rejected CORS attempts
      console.warn(`[CORS] Rejected origin: ${origin}`);
      return callback(new Error('CORS policy violation'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control'],
    exposedHeaders: ['Set-Cookie'],
    maxAge: 3600, // Preflight cache 1 hour
  })
);
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(cookieParser());
// Mount vendor personal-info before the 1mb global JSON limit: the submission
// carries two base64 Fayda ID scans, so the router sets its own 12 MB limit.
app.use('/api/vendor/personal-info', vendorPersonalInfoRoutes);
// Mount upload route before the 1mb global JSON limit so it can accept up to 5 MB base64 images
app.use('/api/uploads', uploadRoutes);
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// ── Session tracking (optional, works alongside JWT) ─────────────────────────
app.use(sessionMiddleware);

// ── Global rate limit ────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/dispatch', dispatchRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/realtime', realtimeRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/ai/ops', opsManagerRoutes);
app.use('/api/ai/automation', automationRoutes);
app.use('/api/ai/advanced', advancedAIRoutes);
app.use('/api/ai', aiRoutes);

// Order & Payment routes (mounted synchronously before errorHandler)
const orderRouter = express.Router();
orderRouter.post('/', authenticate, fraudCheckMiddleware, createOrder);
orderRouter.get('/', authenticate, listOrders);
orderRouter.get('/:id', authenticate, getOrder);
orderRouter.patch(
  '/:id/status',
  authenticate,
  authorize('VENDOR', 'DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN', 'ADMINISTRATOR', 'CUSTOMER', 'BUYER'),
  updateOrderStatus,
);
app.use('/api/orders', orderRouter);

const paymentRouter = express.Router();
paymentRouter.post('/initiate', authenticate, fraudCheckMiddleware, async (req, res, next) => {
  try {
    const result = await initiatePayment(req.body, req.user!.sub, req.user!.role);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
paymentRouter.post('/webhook/chapa', chapaWebhook);
app.use('/api/payments', paymentRouter);

// Chapa payment routes
import chapaRoutes from './modules/payment/chapa.routes';
app.use('/api/payments/chapa', chapaRoutes);

// Payment screenshot routes
import screenshotRoutes from './modules/payment/screenshot.routes';
app.use('/api/payments', screenshotRoutes);

// Safaricom M-Pesa Daraja STK Push routes
import mpesaRoutes from './modules/payment/mpesa.routes';
import { assertMpesaStartupConfigIfRequired } from './modules/payment/mpesa.service';
assertMpesaStartupConfigIfRequired();
app.use('/api/payments/mpesa', mpesaRoutes);

// ── Root info & Health check ─────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    name: 'Berry Delivery Backend API',
    status: 'online',
    message: 'Delivery System Melese backend service is operational.',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      cart: '/api/cart',
      dispatch: '/api/dispatch',
      payments: '/api/payments',
      admin: '/api/admin',
    },
    timestamp: new Date().toISOString(),
  });
});

let lastHealth = { at: 0, database: 'unknown' as 'connected' | 'disconnected' | 'unknown' };
app.get('/health', async (_req, res) => {
  const now = Date.now();
  let database = lastHealth.database;
  if (now - lastHealth.at > 10000) {
    try {
      await Promise.race([
        prisma.$queryRaw`SELECT 1`,
        new Promise((_, reject) => setTimeout(() => reject(new Error('health db timeout')), 4000)),
      ]);
      database = 'connected';
    } catch {
      // keep last known connected state on transient timeout
      database = lastHealth.database === 'connected' ? 'connected' : 'unknown';
    }
    lastHealth = { at: now, database };
  }
  res.status(200).json({
    status: database === 'connected' ? 'ok' : 'degraded',
    database,
    redis: redis.status,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/ready', async (_req, res) => {
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error('ready db timeout')), 4000)),
    ]);
    res.status(200).json({ ready: true, database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ ready: false, database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// ── Error handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDB();
  await ensureConfiguredAdminAccount();
  try {
    await connectRedis();
  } catch (err: any) {
    logger.warn(`Redis connection skipped: ${err.message}`);
  }
  try {
    await setupQueues();
  } catch (err: any) {
    logger.warn(`Queue setup skipped: ${err.message}`);
  }
  scheduleSessionCleanup();
  scheduleAIJobs();
  
  // Initialize WebSocket server
  const io = initializeWebSocket(httpServer);
  logger.info('✅ WebSocket server initialized');
  
  // Auto-cancel stale pending orders every 5 minutes (vendor SLA).
  setInterval(() => {
    cancelStalePendingOrders(15).catch((e) => logger.warn('Stale order cancel job failed:', e));
  }, 5 * 60 * 1000);
  
  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 Berry Delivery API running on http://localhost:${env.PORT}`);
    logger.info(`🔌 WebSocket server ready for real-time connections`);
    
    // Initialize AI services in background (non-blocking)
    import('./modules/ai/lazy-ai').then(({ initializeAIServices }) => {
      initializeAIServices().catch((error) => {
        logger.warn('AI services initialization failed:', error);
      });
    });
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});

const shutdown = (signal: string) => {
  logger.info(`Received ${signal}, shutting down gracefully...`);
  httpServer.close(async () => {
    try {
      await prisma.$disconnect();
    } catch {}
    try {
      await redis.quit();
    } catch {}
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

