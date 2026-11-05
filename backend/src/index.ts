import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { connectDB } from './config/database';
import { connectRedis } from './config/redis';
import { errorHandler } from './middlewares/errorHandler';
import { apiLimiter } from './middlewares/rateLimiter';
import { logger, createRequestLogger } from './utils/logger';
import { setupQueues } from './queues';

// Route modules
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/catalog/product.routes';
import cartRoutes from './modules/cart/cart.routes';
import dispatchRoutes from './modules/dispatch/dispatch.routes';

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
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 3600, // Preflight cache 1 hour
  })
);
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Global rate limit ────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/dispatch', dispatchRoutes);

// Order & Payment routes – import dynamically to keep file small
import('./modules/order/order.controller').then(async () => {
  const orderRouter = (await import('express')).Router();
  const { createOrder, getOrder, listOrders, updateOrderStatus } = await import('./modules/order/order.controller');
  const { authenticate, authorize } = await import('./middlewares/authenticate');

  orderRouter.post('/', authenticate, createOrder);
  orderRouter.get('/', authenticate, listOrders);
  orderRouter.get('/:id', authenticate, getOrder);
  orderRouter.patch('/:id/status', authenticate, authorize('VENDOR', 'DRIVER', 'ADMIN'), updateOrderStatus);
  app.use('/api/orders', orderRouter);
});

import('./modules/payment/webhook.controller').then(async () => {
  const paymentRouter = (await import('express')).Router();
  const { chapaWebhook } = await import('./modules/payment/webhook.controller');
  const { initiatePayment } = await import('./modules/payment/payment.gateway');
  const { authenticate } = await import('./middlewares/authenticate');

  paymentRouter.post('/initiate', authenticate, async (req, res, next) => {
    try {
      const result = await initiatePayment(req.body);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  });
  paymentRouter.post('/webhook/chapa', chapaWebhook);
  app.use('/api/payments', paymentRouter);
});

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
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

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
  app.listen(env.PORT, () => {
    logger.info(`🚀 Berry Delivery API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
