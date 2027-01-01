import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { publishRealtime } from '../../lib/realtime';
import { OrderStatus } from '../../types/enums';
import { chapaService } from '../../services/chapa.service';
import { env } from '../../config/env';
import { emitOrderStatusChanged, emitOrderCreated, emitDashboardStatsUpdate } from '../../lib/events';

// Product shape from Prisma (mirrors schema without depending on generated client)
interface ProductRecord {
  id: string;
  vendorId: string;
  name: string;
  price: number;
  discountPrice: number | null;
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

  const vendor = await prisma.vendor.findUnique({ where: { id: input.vendorId } });
  if (!vendor) throw new AppError(404, 'Vendor not found');
  if (!vendor.isOpen) throw new AppError(400, 'This vendor is currently closed');

  // Create order in transaction (NO external network calls inside the transaction).
  const order = await prisma.$transaction(async (tx) => {
    // Lock/validate products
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
    const subtotal = input.items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!;
      return sum + (p.discountPrice ?? p.price) * item.quantity;
    }, 0);
    if (vendor.minOrderAmount > 0 && subtotal < vendor.minOrderAmount) {
      throw new AppError(400, `Minimum order amount is ETB ${vendor.minOrderAmount}`);
    }
    const totalAmount = subtotal + deliveryFee;

    const pickupLat = vendor.latitude ?? null;
    const pickupLng = vendor.longitude ?? null;
    let distanceKm: number | null = null;
    let mapEtaMinutes: number | null = null;
    if (
      pickupLat != null &&
      pickupLng != null &&
      input.latitude != null &&
      input.longitude != null
    ) {
      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const dLat = toRad(input.latitude - pickupLat);
      const dLon = toRad(input.longitude - pickupLng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(pickupLat)) * Math.cos(toRad(input.latitude)) * Math.sin(dLon / 2) ** 2;
      distanceKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
      mapEtaMinutes = Math.max(8, Math.round((distanceKm * 2.6 + 6) * 10) / 10);
    }

    // Create order
    const newOrder = await tx.order.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        customerId: input.customerId,
        vendorId: input.vendorId,
        deliveryAddress: input.deliveryAddress,
        deliveryLat: input.latitude,
        deliveryLng: input.longitude,
        pickupLat,
        pickupLng,
        distanceKm,
        mapEtaMinutes,
        estimatedDelivery: mapEtaMinutes ? new Date(Date.now() + mapEtaMinutes * 60000) : null,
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
              unitPrice: prod ? (prod.discountPrice ?? prod.price) : 0,
            };
          }),
        },
      },
      include: { items: true },
    });

    const txRef = chapaService.generateTxRef(newOrder.id);

    // Create payment record (checkout URL filled after transaction if needed)
    await tx.payment.create({
      data: {
        orderId: newOrder.id,
        method: (input.paymentMethod as any) || 'CASH_ON_DELIVERY',
        amount: totalAmount,
        currency: 'ETB',
        transactionRef: txRef,
        checkoutUrl: null,
        status: input.paymentMethod === 'CASH_ON_DELIVERY' ? 'COMPLETED' : 'PENDING',
      },
    });

    // Add to outbox for event publishing
    await tx.outboxEvent.create({
      data: {
        eventType: 'ORDER_CREATED',
        payload: { orderId: newOrder.id, customerId: newOrder.customerId },
      },
    });

    return { ...newOrder, paymentUrl: null as string | null, txRef };
  }, { maxWait: 10000, timeout: 20000 });

  // Initialize Chapa outside the DB transaction (network call can be slow).
  let checkoutUrl: string | null = null;
  if (input.paymentMethod === 'CHAPA' && chapaService.isConfigured()) {
    try {
      const customerName = customer.fullName || customer.name || 'Customer';
      const [firstName, ...lastNameParts] = customerName.split(' ');
      const lastName = lastNameParts.join(' ') || firstName;

      checkoutUrl = await chapaService.initializePayment({
        amount: order.total,
        currency: 'ETB',
        email: customer.email || `${customer.phone}@berry.delivery`,
        firstName,
        lastName,
        phoneNumber: customer.phone,
        txRef: order.txRef,
        callbackUrl: `${env.WEBHOOK_BASE_URL}/api/payments/chapa/webhook`,
        returnUrl: `${env.FRONTEND_URL}/orders/${order.id}`,
        customization: {
          title: 'Berry Delivery',
          description: `Order #${order.id.slice(0, 8)}`,
        },
      });

      await prisma.payment.updateMany({
        where: { orderId: order.id },
        data: { checkoutUrl, transactionRef: order.txRef },
      });
    } catch (error: any) {
      // Order is already created; mark payment as failed but don't lose the order.
      console.error('Chapa initialization failed:', error.message);
      await prisma.payment.updateMany({
        where: { orderId: order.id },
        data: { status: 'FAILED' as any, failureReason: error.message?.slice(0, 250) || 'Chapa initialization failed' },
      }).catch(() => undefined);
    }
  }

  // Fetch complete order with payment
  const completeOrder = await prisma.order.findUnique({
    where: { id: order.id },
    include: { items: true, payment: true },
  });

  // Best-effort notifications (do not fail the order).
  try {
    await prisma.notification.createMany({
      data: [
        {
          userId: vendor.userId,
          type: 'ORDER' as any,
          title: 'New order received',
          body: `Order #${order.id.slice(0, 8)} was placed for ETB ${order.total}.`,
          data: { orderId: order.id, status: 'PENDING' } as any,
        },
        {
          userId: input.customerId,
          type: 'ORDER' as any,
          title: 'Order placed',
          body: `Your order #${order.id.slice(0, 8)} was placed successfully.`,
          data: { orderId: order.id, status: 'PENDING' } as any,
        },
      ],
    });
    publishRealtime({ type: 'order.new', userId: vendor.userId, data: { orderId: order.id } });
    publishRealtime({ type: 'notification.new', userId: vendor.userId, data: { orderId: order.id } });
    publishRealtime({ type: 'order.new', userId: input.customerId, data: { orderId: order.id } });
    publishRealtime({ type: 'notification.new', userId: input.customerId, data: { orderId: order.id } });
    publishRealtime({ type: 'order.new', role: 'ADMIN', data: { orderId: order.id } });
    publishRealtime({ type: 'order.new', role: 'ADMINISTRATOR', data: { orderId: order.id } });
    
    // ✅ Emit real-time WebSocket event for order creation
    emitOrderCreated({
      id: order.id,
      customerId: input.customerId,
      vendorId: vendor.id,
      status: 'PENDING',
      total: order.total,
    });
    
    // ✅ Emit dashboard stats update (triggers live refresh)
    emitDashboardStatsUpdate({ event: 'order:created', orderId: order.id });

    // ✅ Trigger real-time AI automation for new order address/pricing check
    import('../automation/automation.engine')
      .then(({ emitAutomationEvent }) =>
        emitAutomationEvent('order.created', {
          orderId: order.id,
          customerId: input.customerId,
          vendorId: vendor.id,
          deliveryAddress: order.deliveryAddress,
          total: order.total,
        }),
      )
      .catch(() => undefined);

    // ✅ Trigger real-time AI automation for COD orders
    if (input.paymentMethod === 'CASH_ON_DELIVERY') {
      import('../automation/automation.engine')
        .then(({ emitAutomationEvent }) =>
          emitAutomationEvent('order.paid', {
            orderId: order.id,
            customerId: input.customerId,
            vendorId: vendor.id,
            pickupLat: vendor.latitude ?? undefined,
            pickupLng: vendor.longitude ?? undefined,
          }),
        )
        .catch(() => undefined);
    }
  } catch (e) {
    console.warn('[Order] notification failed:', (e as Error)?.message || e);
  }

  return completeOrder ? { ...completeOrder, paymentUrl: checkoutUrl } : { ...order, paymentUrl: checkoutUrl };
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

export async function listOrders(userId: string, role: string, opts?: { page?: number; limit?: number; status?: string }) {
  const page = Math.max(1, Number(opts?.page || 1));
  const limit = Math.min(100, Math.max(1, Number(opts?.limit || 50)));
  const skip = (page - 1) * limit;
  const status = opts?.status ? String(opts.status).toUpperCase() : undefined;
  const include = {
    items: true,
    payment: true,
    customer: { select: { id: true, fullName: true, name: true, phone: true } },
    vendor: { select: { id: true, storeName: true, userId: true, address: true, city: true } },
    driver: { select: { id: true, user: { select: { fullName: true, name: true, phone: true } } } },
  };
  const base = { include, orderBy: { placedAt: 'desc' as const }, skip, take: limit };

  if (role === 'ADMIN' || role === 'ADMINISTRATOR' || role === 'DISPATCHER') {
    return prisma.order.findMany({ ...base, where: status ? { status: status as any } : undefined });
  }
  if (role === 'VENDOR') {
    const vendor = await prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) return [];
    return prisma.order.findMany({ ...base, where: { vendorId: vendor.id, ...(status ? { status: status as any } : {}) } });
  }
  if (role === 'DRIVER' || role === 'COURIER' || role === 'DELIVERY_WORKER') {
    const driver = await prisma.driver.findUnique({ where: { userId } });
    if (!driver) return [];
    return prisma.order.findMany({ ...base, where: { driverId: driver.id, ...(status ? { status: status as any } : {}) } });
  }
  return prisma.order.findMany({ ...base, where: { customerId: userId, ...(status ? { status: status as any } : {}) } });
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
  if (status === OrderStatus.DELIVERED) {
    const deliveredAt = new Date();
    updateData.deliveredAt = deliveredAt;
    if (order.placedAt) {
      updateData.actualDeliveryMinutes = Math.max(
        1,
        Math.round(((deliveredAt.getTime() - order.placedAt.getTime()) / 60000) * 10) / 10,
      );
    }
  }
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

    // Release reserved stock on cancellation (only if it was reserved).
    if (status === OrderStatus.CANCELLED) {
      const items = await tx.orderItem.findMany({ where: { orderId } });
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId }, select: { stock: true, reservedStock: true } });
        if (product && (product.stock || 0) > 0) {
          await tx.product.update({
            where: { id: item.productId },
            data: { reservedStock: { decrement: Math.min(item.qty, product.reservedStock || 0) } },
          });
        }
      }
    }

    return updatedOrder;
  });

  try {
    const statusLabel = String(status).replace(/_/g, ' ');
    const driverUser = order.driverId ? await prisma.driver.findUnique({ where: { id: order.driverId }, select: { userId: true } }) : null;
    const targets = Array.from(new Set([order.customerId, order.vendor.userId, driverUser?.userId].filter(Boolean))) as string[];
    if (targets.length) {
      await prisma.notification.createMany({
        data: targets.map((userId) => ({
          userId,
          type: 'ORDER' as any,
          title: `Order ${statusLabel.toLowerCase()}`,
          body: `Order #${orderId.slice(0, 8)} is now ${statusLabel.toLowerCase()}.`,
          data: { orderId, status } as any,
        })),
      });
      for (const userId of targets) {
        publishRealtime({ type: 'order.status', userId, data: { orderId, status } });
        publishRealtime({ type: 'notification.new', userId, data: { orderId, status } });
      }
    }
    
    // ✅ Emit real-time WebSocket event for order status change
    emitOrderStatusChanged(orderId, order.status, status, {
      customerId: order.customerId,
      vendorId: order.vendor.userId,
      driverId: driverUser?.userId,
    });
    
    // ✅ Emit dashboard stats update (triggers live refresh)
    emitDashboardStatsUpdate({ event: 'order:status:changed', orderId, status });

    // ✅ Trigger real-time AI automation on order status transitions
    if (status === OrderStatus.READY_FOR_PICKUP && !order.driverId) {
      import('../automation/automation.engine')
        .then(({ emitAutomationEvent }) =>
          emitAutomationEvent('order.paid', {
            orderId,
            customerId: order.customerId,
            vendorId: order.vendorId,
            pickupLat: order.pickupLat ?? undefined,
            pickupLng: order.pickupLng ?? undefined,
          }),
        )
        .catch(() => undefined);
    } else if (status === OrderStatus.OUT_FOR_DELIVERY && order.mapEtaMinutes && order.placedAt) {
      const elapsedMin = (Date.now() - order.placedAt.getTime()) / 60000;
      const delayMinutes = Math.round(elapsedMin - order.mapEtaMinutes);
      if (delayMinutes >= env.AUTOMATION_DELAY_THRESHOLD_MINUTES) {
        import('../automation/automation.engine')
          .then(({ emitAutomationEvent }) =>
            emitAutomationEvent('order.delay_predicted', {
              orderId,
              customerId: order.customerId,
              delayMinutes,
            }),
          )
          .catch(() => undefined);
      }
    } else if (status === OrderStatus.CANCELLED && order.driverId) {
      import('../automation/automation.engine')
        .then(({ emitAutomationEvent }) =>
          emitAutomationEvent('order.delivery_failed', {
            orderId,
            customerId: order.customerId,
            driverId: order.driverId,
            reason: reason || 'Delivery cancelled mid-transit',
          }),
        )
        .catch(() => undefined);
    }
  } catch (e) {
    console.warn('[Order] status notification failed:', (e as Error)?.message || e);
  }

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

    if (updated.status === 'COMPLETED') {
      import('../automation/automation.engine')
        .then(({ emitAutomationEvent }) =>
          emitAutomationEvent('order.paid', {
            orderId: payment.orderId,
            customerId: payment.order.customerId,
            vendorId: payment.order.vendorId,
            pickupLat: payment.order.pickupLat ?? undefined,
            pickupLng: payment.order.pickupLng ?? undefined,
          }),
        )
        .catch(() => undefined);
    }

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

/**
 * Auto-cancel stale pending orders (vendor didn't respond). Safe to call repeatedly.
 */
export async function cancelStalePendingOrders(olderThanMinutes = 15) {
  const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000);
  const stale = await prisma.order.findMany({
    where: { status: OrderStatus.PENDING, placedAt: { lt: cutoff } },
    select: { id: true },
    take: 50,
  });
  let cancelled = 0;
  for (const o of stale) {
    try {
      await updateOrderStatus(o.id, OrderStatus.CANCELLED, undefined, 'ADMIN', 'Auto-cancelled: vendor did not respond in time');
      cancelled++;
    } catch (e) {
      console.warn('[Order] stale cancel failed:', o.id, (e as Error)?.message || e);
    }
  }
  return { found: stale.length, cancelled };
}
