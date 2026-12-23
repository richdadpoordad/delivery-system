import { prisma } from '../../config/database';
import { ensureOrderThread } from '../messages/messages.service';
import { publishRealtime } from '../../lib/realtime';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus, PaymentStatus } from '../../types/enums';

export async function getDriverStats(driverId: string) {
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw new AppError(404, 'Driver not found');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalDeliveries, activeDeliveries, todayDeliveries, todayEarnings, totalEarnings] = await Promise.all([
    prisma.order.count({
      where: { driverId, status: OrderStatus.DELIVERED },
    }),
    prisma.order.count({
      where: { driverId, status: OrderStatus.OUT_FOR_DELIVERY },
    }),
    prisma.order.count({
      where: { 
        driverId, 
        status: OrderStatus.DELIVERED,
        deliveredAt: { gte: today }
      },
    }),
    prisma.order.aggregate({
      where: { 
        driverId, 
        status: OrderStatus.DELIVERED,
        deliveredAt: { gte: today }
      },
      _sum: { deliveryFee: true }
    }),
    prisma.order.aggregate({
      where: { 
        driverId, 
        status: OrderStatus.DELIVERED
      },
      _sum: { deliveryFee: true, tip: true }
    }),
  ]);

  return {
    totalDeliveries,
    activeDeliveries,
    todayDeliveries,
    todayEarnings: todayEarnings._sum.deliveryFee || 0,
    totalEarnings: (totalEarnings._sum.deliveryFee || 0) + (totalEarnings._sum.tip || 0),
    rating: driver.rating,
    isOnline: driver.isOnline,
    isVerified: driver.isVerified,
  };
}

export async function getDriverOrders(driverId: string) {
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw new AppError(404, 'Driver not found');

  return prisma.order.findMany({
    where: { driverId },
    include: { 
      items: { include: { product: true } },
      vendor: true, 
      customer: { select: { id: true, name: true, fullName: true, phone: true } },
      address: true,
    },
    orderBy: { placedAt: 'desc' },
  });
}

export async function getAvailableOrders(latitude?: number, longitude?: number, radiusKm: number = 10) {
  // Get orders ready for pickup without a driver assigned
  const availableOrders = await prisma.order.findMany({
    where: {
      status: OrderStatus.READY_FOR_PICKUP,
      driverId: null,
    },
    include: {
      items: { include: { product: true } },
      vendor: true,
      customer: { select: { id: true, name: true, fullName: true, phone: true } },
      address: true,
    },
    orderBy: { placedAt: 'asc' },
    take: 20, // Limit to 20 nearest orders
  });

  // If driver location provided, calculate distance and sort by proximity
  if (latitude && longitude) {
    const ordersWithDistance = availableOrders.map(order => {
      const distance = calculateDistance(
        latitude,
        longitude,
        order.vendor.latitude || 0,
        order.vendor.longitude || 0
      );
      return { ...order, distance };
    }).filter(order => order.distance <= radiusKm);

    return ordersWithDistance.sort((a, b) => a.distance - b.distance);
  }

  return availableOrders;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export async function acceptOrder(orderId: string, driverId: string) {
  const driver = await prisma.driver.findUnique({ where: { id: driverId }, select: { isVerified: true } });
  if (!driver) throw new AppError(404, 'Driver not found');
  if (!driver.isVerified) throw new AppError(403, 'Your driver account is pending admin approval.');

  // Atomically claim an unassigned READY_FOR_PICKUP order. The conditional
  // updateMany prevents two workers from accepting the same order.
  const claimed = await prisma.$transaction(async (tx) => {
    const active = await tx.order.count({
      where: {
        driverId,
        status: { in: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.READY_FOR_PICKUP] },
      },
    });
    if (active > 0) throw new AppError(409, 'You already have an active delivery');

    const result = await tx.order.updateMany({
      where: { id: orderId, driverId: null, status: OrderStatus.READY_FOR_PICKUP },
      data: {
        driverId,
        status: OrderStatus.OUT_FOR_DELIVERY,
        pickedUpAt: new Date(),
      },
    });
    if (result.count === 0) {
      const current = await tx.order.findUnique({ where: { id: orderId } });
      if (!current) throw new AppError(404, 'Order not found');
      if (current.driverId) throw new AppError(409, 'Order already assigned to another driver');
      throw new AppError(400, 'Order is not ready for pickup');
    }
    return tx.order.findUnique({
      where: { id: orderId },
      include: { vendor: true, customer: true },
    });
  });
  ensureOrderThread(orderId).catch(() => undefined);
  return claimed;
}

export async function updateLocation(
  driverId: string, 
  latitude: number, 
  longitude: number,
  heading?: number,
  speed?: number,
  accuracy?: number
) {
  const driver = await prisma.driver.update({
    where: { id: driverId },
    data: { latitude, longitude, lastSeenAt: new Date(), isOnline: true },
  });

  // Update tracking for active orders
  const activeOrders = await prisma.order.findMany({
    where: { driverId, status: OrderStatus.OUT_FOR_DELIVERY },
  });

  for (const order of activeOrders) {
    await prisma.deliveryTracking.create({
      data: {
        orderId: order.id,
        driverId,
        latitude,
        longitude,
        heading,
        speed,
        accuracy,
      },
    });
  }

  return driver;
}

export async function toggleOnlineStatus(driverId: string, isOnline: boolean) {
  const driver = await prisma.driver.findUnique({ where: { id: driverId }, select: { isVerified: true } });
  if (!driver) throw new AppError(404, 'Driver not found');
  if (isOnline && !driver.isVerified) {
    throw new AppError(403, 'Your driver account is pending admin approval. You can go online after approval.');
  }
  return prisma.driver.update({
    where: { id: driverId },
    data: { isOnline: !!isOnline, lastSeenAt: new Date() },
  });
}

export async function markPickedUp(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({ 
    where: { id: orderId },
    include: { vendor: true, customer: true }
  });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.driverId !== driverId) throw new AppError(403, 'Not your order');
  
  if (
    order.status !== OrderStatus.CONFIRMED &&
    order.status !== OrderStatus.PREPARING &&
    order.status !== OrderStatus.READY_FOR_PICKUP &&
    order.status !== OrderStatus.OUT_FOR_DELIVERY
  ) {
    throw new AppError(400, 'Order cannot be marked as picked up');
  }

  // Create status history
  await prisma.orderStatusHistory.create({
    data: {
      orderId,
      fromStatus: order.status,
      toStatus: OrderStatus.OUT_FOR_DELIVERY,
      reason: 'Order picked up by driver',
    },
  });

  const result = await prisma.order.update({
    where: { id: orderId },
    data: { 
      status: OrderStatus.OUT_FOR_DELIVERY,
      pickedUpAt: new Date() 
    },
    include: { 
      vendor: true, 
      customer: { select: { id: true, name: true, fullName: true, phone: true } },
      address: true,
      items: { include: { product: true } }
    }
  });

  publishRealtime({ type: 'order.status', userId: result.customerId, data: { orderId, status: OrderStatus.OUT_FOR_DELIVERY } });
  publishRealtime({ type: 'order.status', userId: result.vendor.userId, data: { orderId, status: OrderStatus.OUT_FOR_DELIVERY } });
  publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: OrderStatus.OUT_FOR_DELIVERY } });

  return result;
}

export async function markDelivered(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({ 
    where: { id: orderId },
    include: { driver: true }
  });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.driverId !== driverId) throw new AppError(403, 'Not your order');
  if (order.status !== OrderStatus.OUT_FOR_DELIVERY) {
    throw new AppError(400, 'Order is not out for delivery');
  }

  const result = await prisma.$transaction(async (tx) => {
    const now = new Date();
    const updated = await tx.order.updateMany({
      where: { id: orderId, driverId, status: OrderStatus.OUT_FOR_DELIVERY },
      data: {
        status: OrderStatus.DELIVERED,
        deliveredAt: now,
        ...(order.paymentMethod === 'CASH_ON_DELIVERY'
          ? { paymentStatus: PaymentStatus.COMPLETED }
          : {}),
      },
    });
    if (updated.count !== 1) {
      throw new AppError(409, 'This order has already been completed or changed');
    }

    if (order.paymentMethod === 'CASH_ON_DELIVERY') {
      const paymentUpdated = await tx.payment.updateMany({
        where: { orderId, status: PaymentStatus.PENDING },
        data: { status: PaymentStatus.COMPLETED, paidAt: now },
      });
      if (paymentUpdated.count !== 1) {
        throw new AppError(409, 'Cash payment record is not awaiting collection');
      }

      const orderItems = await tx.orderItem.findMany({
        where: { orderId },
        select: { productId: true, qty: true },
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

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status,
        toStatus: OrderStatus.DELIVERED,
        reason: 'Order delivered successfully',
        changedBy: order.driver?.userId,
      },
    });
    await tx.driver.update({
      where: { id: driverId },
      data: { totalDeliveries: { increment: 1 } },
    });

    return tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        vendor: true,
        customer: { select: { id: true, name: true, fullName: true, phone: true } },
        address: true,
        items: { include: { product: true } },
      },
    });
  });

  publishRealtime({ type: 'order.status', userId: result.customerId, data: { orderId, status: OrderStatus.DELIVERED } });
  publishRealtime({ type: 'order.status', userId: result.vendor.userId, data: { orderId, status: OrderStatus.DELIVERED } });
  publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: OrderStatus.DELIVERED } });

  return result;
}
