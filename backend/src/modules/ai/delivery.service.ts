/**
 * AI Delivery Service
 * Delivery time predictions using historical data
 */

import { prisma } from '../../config/database';
import { getAIProvider } from './providers';

/**
 * Predict delivery time for an order
 */
export async function predictDeliveryTime(params: {
  vendorId: string;
  customerId: string;
  addressId: string;
  orderValue: number;
  itemCount: number;
}) {
  // Get historical data for this vendor
  const historicalOrders = await prisma.order.findMany({
    where: {
      vendorId: params.vendorId,
      status: 'DELIVERED',
      deliveredAt: { not: null },
    },
    orderBy: { placedAt: 'desc' },
    take: 100,
    select: {
      placedAt: true,
      deliveredAt: true,
      total: true,
    },
  });

  if (historicalOrders.length < 10) {
    // Not enough data, return conservative estimate
    return {
      estimatedMinutes: 45,
      confidence: 'low',
      range: { min: 30, max: 60 },
      basedOn: 'default',
    };
  }

  // Calculate actual delivery times
  const deliveryTimes = historicalOrders
    .filter((o) => o.deliveredAt)
    .map((o) => {
      const diff = o.deliveredAt!.getTime() - o.placedAt.getTime();
      return Math.round(diff / (1000 * 60)); // Convert to minutes
    });

  // Statistical analysis
  const avg = deliveryTimes.reduce((sum, t) => sum + t, 0) / deliveryTimes.length;
  const sorted = [...deliveryTimes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const p90 = sorted[Math.floor(sorted.length * 0.9)]; // 90th percentile

  // Get current time of day factor
  const hour = new Date().getHours();
  let timeOfDayFactor = 1.0;

  if (hour >= 11 && hour <= 13) {
    timeOfDayFactor = 1.3; // Lunch rush
  } else if (hour >= 18 && hour <= 20) {
    timeOfDayFactor = 1.4; // Dinner rush
  } else if (hour >= 21 || hour <= 6) {
    timeOfDayFactor = 0.8; // Late night / early morning
  }

  // Apply time of day adjustment
  const adjustedEstimate = Math.round(median * timeOfDayFactor);

  return {
    estimatedMinutes: adjustedEstimate,
    confidence: historicalOrders.length > 50 ? 'high' : 'medium',
    range: {
      min: Math.max(15, Math.round(adjustedEstimate * 0.7)),
      max: Math.round(adjustedEstimate * 1.3),
    },
    basedOn: 'historical_data',
    dataPoints: historicalOrders.length,
    statistics: {
      average: Math.round(avg),
      median: Math.round(median),
      p90: Math.round(p90),
    },
  };
}

/**
 * Get real-time ETA for an active order
 */
export async function getOrderETA(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      status: true,
      driverId: true,
      addressId: true,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  // If driver assigned, try to get location from driver table
  if (order.driverId && order.addressId) {
    const driver = await prisma.driver.findUnique({
      where: { id: order.driverId },
      select: { latitude: true, longitude: true },
    });

    const address = await prisma.address.findUnique({
      where: { id: order.addressId },
      select: { latitude: true, longitude: true },
    });

    if (driver?.latitude && driver?.longitude && address?.latitude && address?.longitude) {
      const distance = calculateDistance(driver.latitude, driver.longitude, address.latitude, address.longitude);

      // Assume average speed of 20 km/h in city traffic
      const estimatedMinutes = Math.round((distance / 20) * 60);

      return {
        orderId,
        status: order.status,
        estimatedMinutes: Math.max(5, estimatedMinutes),
        driverDistance: distance,
        hasDriver: true,
      };
    }
  }

  // Fallback: use order status to estimate
  const statusEstimates: Record<string, number> = {
    PENDING: 40,
    CONFIRMED: 35,
    PREPARING: 25,
    READY_FOR_PICKUP: 15,
    OUT_FOR_DELIVERY: 10,
  };

  return {
    orderId,
    status: order.status,
    estimatedMinutes: statusEstimates[order.status] ?? 30,
    hasDriver: false,
  };
}

/**
 * Analyze delivery performance trends
 */
export async function getDeliveryPerformanceTrends(vendorId: string, days: number = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const orders = await prisma.order.findMany({
    where: {
      vendorId,
      status: 'DELIVERED',
      placedAt: { gte: since },
      deliveredAt: { not: null },
    },
    select: {
      placedAt: true,
      deliveredAt: true,
      total: true,
    },
  });

  if (orders.length === 0) {
    return {
      totalOrders: 0,
      averageDeliveryTime: 0,
      onTimePercentage: 0,
      trends: [],
    };
  }

  // Calculate delivery times
  const deliveryTimes = orders.map((o) => ({
    date: o.placedAt.toISOString().split('T')[0],
    minutes: Math.round((o.deliveredAt!.getTime() - o.placedAt.getTime()) / (1000 * 60)),
  }));

  // Group by date
  const dailyStats = deliveryTimes.reduce((acc, { date, minutes }) => {
    if (!acc[date]) {
      acc[date] = { count: 0, totalMinutes: 0 };
    }
    acc[date].count++;
    acc[date].totalMinutes += minutes;
    return acc;
  }, {} as Record<string, { count: number; totalMinutes: number }>);

  const trends = Object.entries(dailyStats).map(([date, stats]) => ({
    date,
    orders: stats.count,
    averageMinutes: Math.round(stats.totalMinutes / stats.count),
  }));

  const avgTime = deliveryTimes.reduce((sum, t) => sum + t.minutes, 0) / deliveryTimes.length;
  const onTime = deliveryTimes.filter((t) => t.minutes <= 45).length; // On-time = under 45 min

  return {
    totalOrders: orders.length,
    averageDeliveryTime: Math.round(avgTime),
    onTimePercentage: Math.round((onTime / orders.length) * 100),
    trends: trends.sort((a, b) => a.date.localeCompare(b.date)),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in kilometers
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
