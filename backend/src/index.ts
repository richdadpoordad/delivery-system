import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env';
import { connectDB, prisma } from './config/database';
import { connectRedis, redis } from './config/redis';
import { errorHandler } from './middlewares/errorHandler';
import { apiLimiter } from './middlewares/rateLimiter';
import { authenticate, authorize } from './middlewares/authenticate';
import { sessionMiddleware } from './middlewares/session';
import { logger, createRequestLogger } from './utils/logger';
import { setupQueues } from './queues';
import { scheduleSessionCleanup } from './jobs/session-cleanup';
import { scheduleAIJobs } from './jobs/ai-background';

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
import aiRoutes from './modules/ai/ai.routes';
import { createOrder, getOrder, listOrders, updateOrderStatus } from './modules/order/order.controller';
import { chapaWebhook } from './modules/payment/webhook.controller';
import { initiatePayment } from './modules/payment/payment.gateway';

const app = express();

// ── Security & logging ───────────────────────────────────────────────────────
app.use(helmet());
app.use(createRequestLogger());

// ── CORS Configuration (Security Fix: Only allow configured origins) ─────
const allowedOrigins = [
  'http://localhost:3001', // Development frontend only
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

// In production, explicitly configure allowed URLs
if (process.env.NODE_ENV === 'production') {
  if (process.env.FRONTEND_URL) {
    allowedOrigins.length = 0; // Clear defaults in production
    allowedOrigins.push(
      process.env.FRONTEND_URL,
      // Add verified production domains only
      'https://berry-delivery.vercel.app',
      'https://api.berrydelivery.com',
      'https://www.berrydelivery.com'
    );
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
app.use('/api/sessions', sessionRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/ai', aiRoutes);

// Order & Payment routes (mounted synchronously before errorHandler)
const orderRouter = express.Router();
orderRouter.post('/', authenticate, createOrder);
orderRouter.get('/', authenticate, listOrders);
orderRouter.get('/:id', authenticate, getOrder);
orderRouter.patch('/:id/status', authenticate, authorize('VENDOR', 'DRIVER', 'ADMIN'), updateOrderStatus);
app.use('/api/orders', orderRouter);

const paymentRouter = express.Router();
paymentRouter.post('/initiate', authenticate, async (req, res, next) => {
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

app.get('/health', async (_req, res) => {
  let database: 'connected' | 'disconnected' = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = 'connected';
  } catch {
    database = 'disconnected';
  }
  const status = database === 'connected' ? 'ok' : 'degraded';
  res.status(status === 'ok' ? 200 : 503).json({
    status,
    database,
    redis: redis.status,
    timestamp: new Date().toISOString(),
  });
});

// Clean JSON 404 handler for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// ── Error handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDB();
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
  app.listen(env.PORT, () => {
    logger.info(`🚀 Berry Delivery API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
