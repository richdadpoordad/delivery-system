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
