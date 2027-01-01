import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus, PaymentStatus } from '../../types/enums';
import { env } from '../../config/env';
import { publishRealtime } from '../../lib/realtime';

/**
 * Chapa webhook – called after a successful / failed payment.
 * Chapa sends a POST with JSON body + signature header.
 * Security: signature verification + idempotency check
 */
export async function chapaWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tx_ref } = req.body as { tx_ref?: string; status?: string; message?: string };
    const chapaSignature = (req.headers['x-chapa-signature'] || req.headers['chapa-signature']) as string | undefined;

    if (!tx_ref || typeof tx_ref !== 'string') {
      res.status(400).json({ message: 'Missing tx_ref' });
      return;
    }

    // 1. Always require signing secret and valid HMAC-SHA256 signature
    const signingSecret = env.CHAPA_WEBHOOK_SECRET || env.CHAPA_SECRET_KEY;
    if (!signingSecret) {
      res.status(500).json({ message: 'Chapa webhook signing secret not configured' });
      return;
    }

    if (!chapaSignature) {
      console.warn('[Chapa Webhook] Missing signature header for tx_ref:', tx_ref);
      res.status(401).json({ message: 'Missing signature' });
      return;
    }

    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    const payload = rawBody ? rawBody.toString('utf8') : JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', signingSecret)
      .update(payload)
      .digest('hex');

    if (
      chapaSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(Buffer.from(chapaSignature), Buffer.from(expectedSignature))
    ) {
      console.warn('[Chapa Webhook] Invalid signature for tx_ref:', tx_ref);
      res.status(401).json({ message: 'Invalid signature' });
      return;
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

    // 4. Double-check transaction with Chapa Verify API (status, amount, currency)
    if (!env.CHAPA_SECRET_KEY) {
      res.status(500).json({ message: 'Chapa secret key not configured for verification' });
      return;
    }

    const verifyRes = await fetch(
      `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(tx_ref)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${env.CHAPA_SECRET_KEY}`,
        },
      }
    );

    if (!verifyRes.ok) {
      console.warn('[Chapa Webhook] Verify API HTTP error for tx_ref:', tx_ref, verifyRes.status);
      res.status(502).json({ message: 'Failed to verify transaction with Chapa' });
      return;
    }

    const verifyJson = (await verifyRes.json()) as {
      status?: string;
      message?: string;
      data?: { status?: string; amount?: number | string; currency?: string };
    };

    const verifiedData = verifyJson.data;
    const isSuccess =
      verifyJson.status === 'success' && verifiedData?.status === 'success';

    if (isSuccess) {
      const paidAmount = Number(verifiedData?.amount);
      const currency = (verifiedData?.currency || '').toUpperCase();
      if (!Number.isFinite(paidAmount) || paidAmount < payment.amount || currency !== 'ETB') {
        console.warn('[Chapa Webhook] Amount/currency mismatch for tx_ref:', tx_ref, {
          paidAmount,
          expectedAmount: payment.amount,
          currency,
        });
        res.status(400).json({ message: 'Verified amount or currency does not match order' });
        return;
      }
    }

    // 5. Determine new statuses from verified API response (never trust webhook body alone)
    const paymentStatus: PaymentStatus = isSuccess ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;
    const orderStatus: OrderStatus = isSuccess ? OrderStatus.CONFIRMED : OrderStatus.CANCELLED;

    // 6. Update payment and order in a single transaction
    const [updatedPayment] = await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: paymentStatus,
          gatewayResponse: verifyJson as any,
          paidAt: isSuccess ? new Date() : null,
          failureReason: !isSuccess ? verifyJson.message || 'Payment verification failed' : null,
        },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: {
          status: orderStatus,
          paymentStatus,
          ...(isSuccess ? { confirmedAt: new Date() } : {}),
        },
        select: { customerId: true },
      }),
    ]);

    if (isSuccess) {
      try {
        publishRealtime({
          type: 'payment.completed',
          userId: updatedPayment ? undefined : undefined,
          data: { orderId: payment.orderId, status: 'COMPLETED', method: 'CHAPA', txRef: tx_ref },
        });
      } catch {}

      import('../automation/automation.engine')
        .then(({ emitAutomationEvent }) =>
          Promise.all([
            emitAutomationEvent('payment.received', {
              orderId: payment.orderId,
              txRef: tx_ref,
              paidAmount: Number(payment.amount ?? 0),
              expectedAmount: Number(payment.amount ?? 0),
              provider: 'CHAPA',
            }),
            emitAutomationEvent('order.paid', {
              orderId: payment.orderId,
            }),
          ]),
        )
        .catch(() => undefined);
    }

    console.log('[Chapa Webhook] Payment processed successfully:', tx_ref, paymentStatus);
    res.status(200).json({ message: 'Webhook processed' });
  } catch (err) {
    console.error('[Chapa Webhook] Error:', err);
    next(err);
  }
}
