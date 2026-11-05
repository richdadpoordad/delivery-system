import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus, PaymentStatus } from '../../types/enums';
import { env } from '../../config/env';

/**
 * Chapa webhook – called after a successful / failed payment.
 * Chapa sends a POST with JSON body + signature header.
 * Security: signature verification + idempotency check
 */
export async function chapaWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tx_ref, status } = req.body as { tx_ref: string; status: string };
    const chapaSignature = req.headers['x-chapa-signature'] as string;

    if (!tx_ref) {
      res.status(400).json({ message: 'Missing tx_ref' });
      return;
    }

    // 1. Verify Chapa signature (prevent tampering)
    if (env.CHAPA_SECRET_KEY && chapaSignature) {
      const expectedSignature = crypto
        .createHmac('sha256', env.CHAPA_SECRET_KEY)
        .update(JSON.stringify(req.body))
        .digest('hex');
      if (chapaSignature !== expectedSignature) {
        console.warn('[Chapa Webhook] Invalid signature for tx_ref:', tx_ref);
        res.status(401).json({ message: 'Invalid signature' });
        return;
      }
    }

    // 2. Find payment by transaction reference
    const payment = await prisma.payment.findUnique({ where: { transactionRef: tx_ref } });
    if (!payment) {
      res.status(404).json({ message: 'Payment not found' });
      return;
    }

    // 3. Idempotency check: if already processed, return success without re-processing
    if (payment.status === PaymentStatus.COMPLETED || payment.status === PaymentStatus.FAILED) {
      console.log('[Chapa Webhook] Payment already processed:', tx_ref, payment.status);
      res.status(200).json({ message: 'Payment already processed' });
      return;
    }

    // 4. Determine new statuses
    const paymentStatus: PaymentStatus =
      status === 'success' ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;
    const orderStatus: OrderStatus =
      paymentStatus === PaymentStatus.COMPLETED ? OrderStatus.CONFIRMED : OrderStatus.CANCELLED;

    // 5. Update payment and order in a single transaction
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: paymentStatus,
          gatewayResponse: req.body,
          paidAt: paymentStatus === PaymentStatus.COMPLETED ? new Date() : null,
          failureReason: paymentStatus === PaymentStatus.FAILED ? req.body.message || 'Payment failed' : null,
        },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: { status: orderStatus },
      }),
    ]);

    console.log('[Chapa Webhook] Payment processed successfully:', tx_ref, paymentStatus);
    res.status(200).json({ message: 'Webhook processed' });
  } catch (err) {
    console.error('[Chapa Webhook] Error:', err);
    next(err);
  }
}
