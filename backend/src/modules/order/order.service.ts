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

export async function createOrder(input: CreateOrderInput) {
  // Idempotency check
  const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
  if (existing) return existing;

  // Fetch product prices
  const products = await prisma.product.findMany({
    where: { id: { in: input.items.map((i) => i.productId) } },
  }) as ProductRecord[];

  const productMap = new Map<string, ProductRecord>(products.map((p) => [p.id, p]));

  // Validate all products belong to the vendor
  for (const item of input.items) {
    const p = productMap.get(item.productId);
    if (!p) throw new AppError(400, `Product ${item.productId} not found`);
    if (p.vendorId !== input.vendorId) throw new AppError(400, `Product ${item.productId} does not belong to vendor`);
    if (!p.isAvailable) throw new AppError(400, `Product "${p.name}" is currently unavailable`);
  }

  const deliveryFee = 30; // flat ETB – replace with dynamic calculation
  const totalAmount =
    input.items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!;
      return sum + p.price * item.quantity;
    }, 0) + deliveryFee;

  const order = await prisma.order.create({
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

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  return prisma.order.update({ where: { id: orderId }, data: { status: status as any } });
}
