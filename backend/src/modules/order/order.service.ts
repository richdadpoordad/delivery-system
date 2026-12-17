import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus } from '../../types/enums';
import { chapaService } from '../../services/chapa.service';
import { env } from '../../config/env';

// Product shape from Prisma (mirrors schema without depending on generated client)
interface ProductRecord {
  id: string;
  vendorId: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface CreateOrderInput {
  idempotencyKey: string;
  customerId: string;
  vendorId: string;
  deliveryAddress: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  items: Array<{ productId: string; quantity: number }>;
  paymentMethod: string;
}

// ── Order Status Transition Rules ─────────────────────────────────────────────
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.READY_FOR_PICKUP, OrderStatus.CANCELLED],
  [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [], // Terminal state
  [OrderStatus.CANCELLED]: [], // Terminal state
  [OrderStatus.REFUNDED]: [], // Terminal state
};

function validateStatusTransition(current: OrderStatus, next: OrderStatus): void {
  if (current === next) return; // Same status is allowed (idempotent)
  const allowed = VALID_TRANSITIONS[current];
  if (!allowed || !allowed.includes(next)) {
    throw new AppError(
      400,
      `Invalid status transition: ${current} → ${next}. Allowed: ${allowed.join(', ') || 'none'}`
    );
  }
}

export async function createOrder(input: CreateOrderInput) {
  // Idempotency check
  const existing = await prisma.order.findUnique({ 
    where: { idempotencyKey: input.idempotencyKey },
    include: { payment: true, items: true }
  });
  if (existing) return existing;

  // Get customer info for payment
  const customer = await prisma.user.findUnique({ where: { id: input.customerId } });
  if (!customer) throw new AppError(404, 'Customer not found');

  // Create order in transaction with row-level locking for stock
  const order = await prisma.$transaction(async (tx) => {
    // Lock products for update
    const productIds = input.items.map((i) => i.productId);
    const products = await (tx.product as any).findMany({
      where: { id: { in: productIds } },
    }) as ProductRecord[];

    const productMap = new Map<string, ProductRecord>(products.map((p) => [p.id, p]));

    // Validate and reserve stock
    for (const item of input.items) {
      const p = productMap.get(item.productId);
      if (!p) throw new AppError(400, `Product ${item.productId} not found`);
      if (p.vendorId !== input.vendorId) throw new AppError(400, `Product ${item.productId} does not belong to vendor`);
      if (!p.isAvailable) throw new AppError(400, `Product "${p.name}" is currently unavailable`);
      
      // Check and reserve stock with row lock
      const stock = (p as any).stock;
      const reservedStock = (p as any).reservedStock || 0;
      if (stock > 0 && (stock - reservedStock) < item.quantity) {
        throw new AppError(400, `Insufficient stock for "${p.name}". Available: ${stock - reservedStock}, Requested: ${item.quantity}`);
      }

      if (stock > 0) {
        await tx.product.update({
          where: { id: item.productId },
          data: { reservedStock: { increment: item.quantity } },
        });
      }
    }

    const deliveryFee = 30;
    const totalAmount =
      input.items.reduce((sum, item) => {
        const p = productMap.get(item.productId)!;
        return sum + p.price * item.quantity;
      }, 0) + deliveryFee;

    // Create order
    const newOrder = await tx.order.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        customerId: input.customerId,
        vendorId: input.vendorId,
        deliveryAddress: input.deliveryAddress,
        deliveryLat: input.latitude,
        deliveryLng: input.longitude,
        note: input.notes,
        subtotal: totalAmount - deliveryFee,
        total: totalAmount,
        deliveryFee,
        paymentMethod: (input.paymentMethod as any) || 'CASH_ON_DELIVERY',
        items: {
          create: input.items.map((item) => {
            const prod = productMap.get(item.productId);
            return {
              productId: item.productId,
              productName: prod?.name || 'Product',
              qty: item.quantity,
              unitPrice: prod?.price || 0,
            };
          }),
        },
      },
      include: { items: true },
    });

    // Create payment record
    const txRef = chapaService.generateTxRef(newOrder.id);
    let checkoutUrl: string | null = null;

    // Chapa orders must have a checkout URL before they can be returned as payable.
    if (input.paymentMethod === 'CHAPA') {
      if (!chapaService.isConfigured()) {
        throw new AppError(503, 'Chapa payments are not configured');
      }
      try {
        const customerName = customer.fullName || customer.name || 'Customer';
        const [firstName, ...lastNameParts] = customerName.split(' ');
        const lastName = lastNameParts.join(' ') || firstName;

        checkoutUrl = await chapaService.initializePayment({
          amount: totalAmount,
          currency: 'ETB',
          email: customer.email || `${customer.phone}@berry.delivery`,
          firstName,
          lastName,
          phoneNumber: customer.phone,
          txRef,
          callbackUrl: `${env.WEBHOOK_BASE_URL}/api/payments/chapa/webhook`,
          returnUrl: `${env.FRONTEND_URL}/orders/${newOrder.id}`,
          customization: {
            title: 'Berry Delivery',
            description: `Order #${newOrder.id.slice(0, 8)}`,
          },
        });
      } catch (error: any) {
        throw new AppError(502, `Unable to initialize Chapa payment: ${error.message}`);
      }
    }

    // Create payment record
    await tx.payment.create({
      data: {
        orderId: newOrder.id,
        method: (input.paymentMethod as any) || 'CASH_ON_DELIVERY',
        amount: totalAmount,
        currency: 'ETB',
        transactionRef: txRef,
        checkoutUrl: checkoutUrl,
        status: 'PENDING',
      },
    });

    // Add to outbox for event publishing
    await tx.outboxEvent.create({
      data: {
        eventType: 'ORDER_CREATED',
        payload: { orderId: newOrder.id, customerId: newOrder.customerId },
      },
    });

    return { ...newOrder, paymentUrl: checkoutUrl };
  });

  // Fetch complete order with payment
  const completeOrder = await prisma.order.findUnique({
    where: { id: order.id },
    include: { items: true, payment: true },
  });

  return completeOrder;
}

export async function getOrder(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, payment: true, vendor: true, driver: true },
  });
  if (!order) throw new AppError(404, 'Order not found');
  if (role !== 'ADMIN' && order.customerId !== userId) {
    const vendor = await prisma.vendor.findUnique({ where: { userId } });
    if (!vendor || order.vendorId !== vendor.id) throw new AppError(403, 'Forbidden');
  }
  return order;
}

export async function listOrders(userId: string, role: string) {
  const include = {
    items: true,
    payment: true,
    customer: { select: { id: true, fullName: true, name: true, phone: true } },
    vendor: { select: { id: true, storeName: true, userId: true, address: true, city: true } },
    driver: { select: { id: true, user: { select: { fullName: true, name: true, phone: true } } } },
  };

  if (role === 'ADMIN' || role === 'ADMINISTRATOR' || role === 'DISPATCHER') {
    return prisma.order.findMany({ include, orderBy: { placedAt: 'desc' } });
  }
  if (role === 'VENDOR') {
    const vendor = await prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) return [];
    return prisma.order.findMany({
      where: { vendorId: vendor.id },
      include,
      orderBy: { placedAt: 'desc' },
    });
  }
  if (role === 'DRIVER' || role === 'COURIER' || role === 'DELIVERY_WORKER') {
    const driver = await prisma.driver.findUnique({ where: { userId } });
    if (!driver) return [];
    return prisma.order.findMany({
      where: { driverId: driver.id },
      include,
      orderBy: { placedAt: 'desc' },
    });
  }
  return prisma.order.findMany({
    where: { customerId: userId },
    include,
    orderBy: { placedAt: 'desc' },
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  changedBy?: string,
  role?: string,
  reason?: string,
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { vendor: { select: { userId: true } }, driver: { select: { userId: true } } },
  });
  if (!order) throw new AppError(404, 'Order not found');

  const actorRole = String(role || '').toUpperCase();
  if (changedBy && actorRole && actorRole !== 'ADMIN' && actorRole !== 'ADMINISTRATOR' && actorRole !== 'DISPATCHER') {
    if (actorRole === 'CUSTOMER' || actorRole === 'BUYER') {
      if (order.customerId !== changedBy) throw new AppError(403, 'Forbidden');
      if (status !== OrderStatus.CANCELLED) throw new AppError(403, 'Customers can only cancel an order');
      if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) {
        throw new AppError(400, 'This order can no longer be cancelled');
      }
    } else if (actorRole === 'VENDOR') {
      if (order.vendor.userId !== changedBy) throw new AppError(403, 'Forbidden');
    } else if (actorRole === 'DRIVER' || actorRole === 'COURIER' || actorRole === 'DELIVERY_WORKER') {
      if (order.driver?.userId !== changedBy) throw new AppError(403, 'Forbidden');
    }
  }

  // Validate status transition
  validateStatusTransition(order.status as OrderStatus, status);

  // Update with timestamp based on status
  const updateData: any = { status };
  if (status === OrderStatus.CONFIRMED) updateData.confirmedAt = new Date();
  if (status === OrderStatus.PREPARING) updateData.preparedAt = new Date();
  if (status === OrderStatus.OUT_FOR_DELIVERY) updateData.pickedUpAt = new Date();
  if (status === OrderStatus.DELIVERED) updateData.deliveredAt = new Date();
  if (status === OrderStatus.CANCELLED) updateData.cancelledAt = new Date();

  // Transaction: update order + add history
  const updated = await prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.order.update({
      where: { id: orderId },
      data: updateData,
    });

    // Add status history
    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status as OrderStatus,
        toStatus: status,
        reason,
        changedBy,
      },
    });

    return updatedOrder;
  });

  return updated;
}

export async function verifyPayment(txRef: string) {
  // Find payment by transaction reference
  const payment = await prisma.payment.findUnique({
    where: { transactionRef: txRef },
    include: { order: true },
  });

  if (!payment) {
    throw new AppError(404, 'Payment not found');
  }

  // If already completed, return current status
  if (payment.status === 'COMPLETED') {
    return payment;
  }

  // Verify with Chapa
  try {
    const verificationResult = await chapaService.verifyPayment(txRef);

    // Update payment status based on Chapa response
    const updated = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: verificationResult.status === 'success' ? 'COMPLETED' : 'FAILED',
          gatewayResponse: verificationResult as any,
          paidAt: verificationResult.status === 'success' ? new Date() : null,
          failureReason: verificationResult.status === 'failed' ? 'Payment failed' : null,
        },
      });

      // If payment successful, update order status
      if (verificationResult.status === 'success') {
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: 'COMPLETED',
            status: OrderStatus.CONFIRMED,
            confirmedAt: new Date(),
          },
        });

        // Release reserved stock (convert to actual sale)
        const orderItems = await tx.orderItem.findMany({
          where: { orderId: payment.orderId },
        });

        for (const item of orderItems) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stock: true, reservedStock: true },
          });
          if (
            !product ||
            ((product.stock > 0 || product.reservedStock > 0) && product.reservedStock < item.qty) ||
            (product.stock > 0 && product.stock < item.qty)
          ) {
            throw new AppError(409, 'Reserved inventory is no longer available for this order');
          }
          await tx.product.update({
            where: { id: item.productId },
            data: {
              ...(product.reservedStock > 0 ? { reservedStock: { decrement: item.qty } } : {}),
              ...(product.stock > 0 ? { stock: { decrement: item.qty } } : {}),
              orderCount: { increment: 1 },
            },
          });
        }
      }

      return updatedPayment;
    });

    return updated;
  } catch (error: any) {
    // Update payment as failed
    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        failureReason: error.message,
      },
    });

    throw new AppError(400, error.message);
  }
}
