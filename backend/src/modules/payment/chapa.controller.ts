import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { verifyPayment } from '../order/order.service';
import { chapaWebhook } from './webhook.controller';
import { logger } from '../../utils/logger';

/**
 * Chapa webhook handler
 * Delegates to the signature-verified webhook controller so missing or
 * invalid Chapa signatures are always rejected.
 */
export async function handleChapaWebhook(req: Request, res: Response, next: NextFunction) {
  return chapaWebhook(req, res, next);
}

/**
 * Manual payment verification endpoint
 * Called by frontend after customer returns from Chapa.
 * Enforces order ownership (or admin role).
 */
export async function verifyChapaPayment(req: Request, res: Response) {
  try {
    const { txRef } = req.params;

    if (!txRef) {
      return res.status(400).json({ error: 'Transaction reference is required' });
    }

    const existing = await prisma.payment.findUnique({
      where: { transactionRef: txRef },
      include: { order: { select: { customerId: true } } },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Payment transaction not found' });
    }

    const role = String(req.user?.role || '').toUpperCase();
    const isAdmin = role === 'ADMIN' || role === 'ADMINISTRATOR';
    if (!isAdmin && existing.order?.customerId !== req.user?.sub) {
      return res.status(403).json({ error: 'Forbidden: not your payment transaction' });
    }

    logger.info(`[ChapaVerify] 🔍 Manual verification requested - TX Ref: ${txRef}`);

    const payment = await verifyPayment(txRef);

    res.status(200).json({
      success: true,
      payment: {
        id: payment.id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        paidAt: payment.paidAt,
      },
    });
  } catch (error: any) {
    logger.error('[ChapaVerify] ❌ Verification failed:', error.message);
    res.status(400).json({ error: error.message });
  }
}
