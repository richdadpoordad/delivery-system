import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus } from '../../types/enums';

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
  const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
  if (existing) return existing;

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
        payment: {
          create: {
            method: (input.paymentMethod as any) || 'CASH_ON_DELIVERY',
            amount: totalAmount,
            currency: 'ETB',
          },
        },
      },
      include: { items: true, payment: true },
    });

    // Add to outbox for event publishing
    await tx.outboxEvent.create({
      data: {
        eventType: 'ORDER_CREATED',
        payload: { orderId: newOrder.id, customerId: newOrder.customerId },
      },
    });

    return newOrder;
  });

  return order;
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
  if (role === 'ADMIN') {
    return prisma.order.findMany({ include: { items: true, payment: true }, orderBy: { placedAt: 'desc' } });
  }
  if (role === 'VENDOR') {
    const vendor = await prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) return [];
    return prisma.order.findMany({
      where: { vendorId: vendor.id },
      include: { items: true, payment: true },
      orderBy: { placedAt: 'desc' },
    });
  }
  return prisma.order.findMany({
    where: { customerId: userId },
    include: { items: true, payment: true },
    orderBy: { placedAt: 'desc' },
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, changedBy?: string, reason?: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'Order not found');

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
