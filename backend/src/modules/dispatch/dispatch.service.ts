import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus } from '../../types/enums';

const EARTH_RADIUS_KM = 6371;

// Haversine formula to calculate distance between two coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export interface FindNearbyDriversInput {
  vendorLat: number;
  vendorLng: number;
  radiusKm: number;
  vehicleType?: string;
}

export async function findNearbyDrivers(input: FindNearbyDriversInput) {
  // Find all online, verified drivers with current location
  const drivers = await prisma.driver.findMany({
    where: {
      isOnline: true,
      isVerified: true,
      latitude: { not: null },
      longitude: { not: null },
      ...(input.vehicleType && { vehicleType: input.vehicleType as any }),
    },
    include: {
      user: {
        select: {
          id: true,
          phone: true,
          fullName: true,
        },
      },
    },
  }) as any[];

  // Filter by distance and calculate ETA
  const nearbyDrivers = drivers
    .map((driver) => {
      if (!driver.latitude || !driver.longitude) return null;
      const distance = calculateDistance(
        input.vendorLat,
        input.vendorLng,
        driver.latitude,
        driver.longitude
      );
      const avgSpeedKmh = 30; // Assume 30 km/h average speed in city
      const etaMinutes = (distance / avgSpeedKmh) * 60;

      return {
        driverId: driver.id,
        userId: driver.user?.id || driver.userId,
        phone: driver.user?.phone || '',
        name: driver.user?.fullName || '',
        rating: driver.rating || 5,
        vehicleType: driver.vehicleType,
        distanceKm: Math.round(distance * 10) / 10,
        etaMinutes: Math.round(etaMinutes),
      };
    })
    .filter((d) => d !== null && d.distanceKm <= input.radiusKm)
    .sort((a, b) => a!.distanceKm - b!.distanceKm);

  return nearbyDrivers;
}

export async function assignDriverToOrder(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { driver: true },
  });

  if (!order) throw new AppError(404, 'Order not found');
  if (order.status !== OrderStatus.READY_FOR_PICKUP) {
    throw new AppError(400, 'Order must be in READY_FOR_PICKUP status to assign driver');
  }
  if (order.driverId) throw new AppError(409, 'Order already has a driver assigned');

  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: { user: true },
  });

  if (!driver) throw new AppError(404, 'Driver not found');
  if (!driver.isOnline) throw new AppError(400, 'Driver is not online');
  if (!driver.isVerified) throw new AppError(400, 'Driver is not verified');

  // Assign driver and update order status
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      driverId: driverId,
      status: OrderStatus.OUT_FOR_DELIVERY,
      pickedUpAt: new Date(),
    },
    include: { driver: { include: { user: true } }, vendor: true },
  });

  // Create delivery tracking record
  await prisma.deliveryTracking.create({
    data: {
      orderId,
      driverId,
      latitude: driver.latitude || 0,
      longitude: driver.longitude || 0,
    },
  });

  return updatedOrder;
}

export async function offerOrderToDriver(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { vendor: true },
  });

  if (!order) throw new AppError(404, 'Order not found');
  if (order.status !== OrderStatus.READY_FOR_PICKUP) {
    throw new AppError(400, 'Order must be ready for pickup');
  }

  // Store driver offer (you would typically use Redis for this with TTL)
  // For now, we'll use a simple flag in the order metadata or a separate table
  // This is a simplified version - production should use Redis pub/sub

  return {
    orderId,
    driverId,
    vendorName: order.vendor.storeName,
    pickupAddress: order.vendor.address,
    deliveryAddress: order.deliveryAddress,
    total: order.total,
    offerExpiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
  };
}

export async function driverAcceptOffer(orderId: string, driverId: string) {
  // In production, verify the offer is still valid and not expired
  return assignDriverToOrder(orderId, driverId);
}

export async function driverRejectOffer(orderId: string, driverId: string) {
  // Log rejection and offer to next driver
  console.log(`Driver ${driverId} rejected order ${orderId}`);
  return { message: 'Offer rejected, offering to next driver' };
}
