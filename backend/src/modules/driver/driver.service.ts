import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus } from '../../types/enums';

export async function getDriverOrders(driverId: string) {
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw new AppError(404, 'Driver not found');

  return prisma.order.findMany({
    where: { driverId },
    include: { items: true, vendor: true, customer: true },
    orderBy: { placedAt: 'desc' },
  });
}

export async function acceptOrder(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.status !== OrderStatus.READY_FOR_PICKUP) {
    throw new AppError(400, 'Order is not ready for pickup');
  }
  if (order.driverId) throw new AppError(409, 'Order already assigned to another driver');

  return prisma.order.update({
    where: { id: orderId },
    data: {
      driverId,
      status: OrderStatus.OUT_FOR_DELIVERY,
      pickedUpAt: new Date(),
    },
    include: { vendor: true, customer: true },
  });
}

export async function updateLocation(driverId: string, latitude: number, longitude: number) {
  const driver = await prisma.driver.update({
    where: { id: driverId },
    data: { latitude, longitude, lastSeenAt: new Date() },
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
      },
    });
  }

  return driver;
}

export async function markPickedUp(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.driverId !== driverId) throw new AppError(403, 'Not your order');
  if (order.status !== OrderStatus.OUT_FOR_DELIVERY) {
    throw new AppError(400, 'Order is not out for delivery');
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { pickedUpAt: new Date() },
  });
}

export async function markDelivered(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.driverId !== driverId) throw new AppError(403, 'Not your order');
  if (order.status !== OrderStatus.OUT_FOR_DELIVERY) {
    throw new AppError(400, 'Order is not out for delivery');
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: OrderStatus.DELIVERED,
      deliveredAt: new Date(),
    },
  });
}
