import { prisma } from '../config/database';
import { OrderStatus, PaymentStatus } from '../types/enums';

const UNPAID_ORDER_EXPIRY_MINUTES = 15;

export async function cancelUnpaidOrders(): Promise<void> {
  const expiryTime = new Date(Date.now() - UNPAID_ORDER_EXPIRY_MINUTES * 60 * 1000);

  const expiredOrders = await prisma.order.findMany({
    where: {
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      placedAt: { lt: expiryTime },
    },
    include: { items: true },
  });

  for (const order of expiredOrders) {
    await prisma.$transaction(async (tx) => {
      // Release reserved stock
      for (const item of order.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true, reservedStock: true },
        });
        if (!product) {
          throw new Error(`Product ${item.productId} is missing for order ${order.id}`);
        }
        if (product.stock > 0 || product.reservedStock > 0) {
          if (product.reservedStock < item.qty) {
            throw new Error(`Reserved stock is inconsistent for product ${item.productId}`);
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { reservedStock: { decrement: item.qty } },
          });
        }
      }

      // Cancel order
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.CANCELLED,
          paymentStatus: PaymentStatus.FAILED,
          cancellationReason: 'Payment timeout - order expired',
          cancelledAt: new Date(),
        },
      });

      // Update payment status
      await tx.payment.update({
        where: { orderId: order.id },
        data: { status: PaymentStatus.FAILED, failureReason: 'Payment timeout' },
      });
    });

    console.log(`[OrderExpiry] Cancelled unpaid order: ${order.id}`);
  }

  console.log(`[OrderExpiry] Processed ${expiredOrders.length} expired orders`);
}

// Run every 5 minutes
if (require.main === module) {
  cancelUnpaidOrders()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[OrderExpiry] Error:', err);
      process.exit(1);
    });
}
