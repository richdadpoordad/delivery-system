import { Request, Response } from 'express';
import { verifyPayment } from '../order/order.service';
import { logger } from '../../utils/logger';

/**
 * Chapa webhook handler
 * Called by Chapa when payment status changes
 */
export async function handleChapaWebhook(req: Request, res: Response) {
  try {
    const { tx_ref, status, trx_ref } = req.body;
    const txRef = tx_ref || trx_ref;

    logger.info(`[ChapaWebhook] 📨 Received webhook - TX Ref: ${txRef}, Status: ${status}`);

    if (!txRef) {
      logger.warn('[ChapaWebhook] ⚠️ Missing tx_ref in webhook payload');
      return res.status(400).json({ error: 'Missing transaction reference' });
    }

    // Verify payment with Chapa
    const payment = await verifyPayment(txRef);

    logger.info(`[ChapaWebhook] ✅ Payment processed - Status: ${payment.status}`);

    res.status(200).json({
      message: 'Webhook processed successfully',
      status: payment.status,
    });
  } catch (error: any) {
    logger.error('[ChapaWebhook] ❌ Webhook processing failed:', error.message);
    // Return 200 to prevent Chapa from retrying
    res.status(200).json({ error: error.message });
  }
}

/**
 * Manual payment verification endpoint
 * Called by frontend after customer returns from Chapa
 */
export async function verifyChapaPayment(req: Request, res: Response) {
  try {
    const { txRef } = req.params;

    if (!txRef) {
      return res.status(400).json({ error: 'Transaction reference is required' });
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
