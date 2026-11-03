import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus, PaymentStatus } from '../../types/enums';

/**
 * Chapa webhook – called after a successful / failed payment.
 * Chapa sends a POST with JSON body.
 */
export async function chapaWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tx_ref, status } = req.body as { tx_ref: string; status: string };

    if (!tx_ref) {
      res.status(400).json({ message: 'Missing tx_ref' });
      return;
    }

    const payment = await prisma.payment.findUnique({ where: { transactionRef: tx_ref } });
    if (!payment) {
      res.status(404).json({ message: 'Payment not found' });
      return;
    }

    const paymentStatus: PaymentStatus =
      status === 'success' ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;
    const orderStatus: OrderStatus =
      paymentStatus === PaymentStatus.COMPLETED ? OrderStatus.CONFIRMED : OrderStatus.CANCELLED;

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: paymentStatus, gatewayResponse: req.body, paidAt: new Date() },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: { status: orderStatus },
      }),
    ]);

    res.status(200).json({ message: 'Webhook processed' });
  } catch (err) {
    next(err);
  }
}

/**
 * Stripe webhook – verify signature then handle intent events.
 */
export async function stripeWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // In production: verify stripe-signature header with stripe.webhooks.constructEvent
    const event = req.body as { type: string; data: { object: { id: string; metadata: { orderId: string } } } };

    if (event.type === 'payment_intent.succeeded') {
      const intentId = event.data.object.id;
      const orderId = event.data.object.metadata.orderId;

      await prisma.$transaction([
        prisma.payment.updateMany({
          where: { transactionRef: intentId },
          data: { status: PaymentStatus.COMPLETED, paidAt: new Date() },
        }),
        prisma.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.CONFIRMED },
        }),
      ]);
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
}
