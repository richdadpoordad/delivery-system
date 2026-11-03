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

// Route modules
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/catalog/product.routes';

const app = express();

// ── Security & logging ───────────────────────────────────────────────────────
app.use(helmet());

const configuredOrigins = env.FRONTEND_URL
  ? env.FRONTEND_URL.split(',').map((u) => u.trim().replace(/\/$/, ''))
  : ['http://localhost:3000'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (
        configuredOrigins.includes(cleanOrigin) ||
        cleanOrigin.endsWith('.vercel.app') ||
        cleanOrigin.includes('localhost') ||
        env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Body parsing ─────────────────────────────────────────────────────────────
// Raw body required for Stripe webhook signature verification
app.use('/api/payments/webhook/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Global rate limit ────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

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
  const { chapaWebhook, stripeWebhook } = await import('./modules/payment/webhook.controller');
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
  paymentRouter.post('/webhook/stripe', stripeWebhook);
  app.use('/api/payments', paymentRouter);
});

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── Error handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDB();
  await connectRedis();
  app.listen(env.PORT, () => {
    console.log(`🚀 Berry Delivery API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
