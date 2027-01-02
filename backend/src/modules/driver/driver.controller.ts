import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { eventEmitter } from '../../lib/events';
import { publishRealtime } from '../../lib/realtime';

async function resolveDriverId(req: Request): Promise<string> {
  const userId = req.user?.sub;
  if (!userId) return '';
  const driver = await prisma.driver.findUnique({ where: { userId }, select: { id: true } });
  return driver?.id ?? '';
}

export class DriverController {
  // Get driver dashboard stats and data
  async getDashboard(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);

      // Get driver profile
      const driver = await prisma.driver.findUnique({
        where: { id: driverId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // Get today's date range
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get available delivery requests (orders ready for pickup)
      const requests = await prisma.order.findMany({
        where: {
          status: 'READY_FOR_PICKUP',
          driverId: null,
        },
        include: {
          vendor: {
            include: {
              user: {
                select: { name: true },
              },
            },
          },
          customer: {
            select: { name: true, phone: true },
          },
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: {
          placedAt: 'desc',
        },
        take: 10,
      });

      // Get active deliveries
      const activeDeliveries = await prisma.order.findMany({
        where: {
          driverId,
          status: {
            in: ['PICKED_UP', 'ON_THE_WAY'],
          },
        },
        include: {
          vendor: {
            include: {
              user: {
                select: { name: true },
              },
            },
          },
          customer: {
            select: { name: true, phone: true },
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      // Get today's completed deliveries
      const todayDeliveries = await prisma.order.findMany({
        where: {
          driverId,
          status: 'DELIVERED',
          deliveredAt: {
            gte: today,
            lt: tomorrow,
          },
        },
      });

      // Calculate today's earnings
      const todayEarnings = todayDeliveries.reduce(
        (sum: number, order: any) => sum + (order.deliveryFee || 0),
        0
      );

      // Get total deliveries count
      const totalDeliveries = await prisma.order.count({
        where: {
          driverId,
          status: 'DELIVERED',
        },
      });

      // Get driver rating
      const ratingData = await prisma.order.aggregate({
        where: {
          driverId,
          driverRating: {
            not: null,
          },
        },
        _avg: {
          driverRating: true,
        },
        _count: {
          driverRating: true,
        },
      });

      // Calculate online time today (simplified - in production, track actual online sessions)
      const onlineTime = driver.isOnline ? Math.floor(Math.random() * 8) + 1 : 0;

      // Calculate acceptance rate (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentOrders = await prisma.order.count({
        where: {
          driverId,
          placedAt: {
            gte: thirtyDaysAgo,
          },
        },
      });

      const acceptanceRate = recentOrders > 0 ? Math.floor((recentOrders / (recentOrders + 2)) * 100) : 100;

      // Calculate completion rate
      const completedOrders = await prisma.order.count({
        where: {
          driverId,
          status: 'DELIVERED',
          placedAt: {
            gte: thirtyDaysAgo,
          },
        },
      });

      const completionRate = recentOrders > 0 ? Math.floor((completedOrders / recentOrders) * 100) : 100;

      // Format requests
      const formattedRequests = requests.map((order: any) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        vendorName: order.vendor.user.name,
        pickupAddress: order.vendor.location || 'Vendor Location',
        deliveryAddress: order.deliveryAddress,
        distance: 3.5, // In production, calculate actual distance
        estimatedEarning: order.deliveryFee || 50,
        items: order.items.length,
        createdAt: order.placedAt,
      }));

      // Format active deliveries
      const formattedActiveDeliveries = activeDeliveries.map((order: any) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer.user.name,
        vendorName: order.vendor.user.name,
        pickupAddress: order.vendor.location || 'Vendor Location',
        deliveryAddress: order.deliveryAddress,
        status: order.status,
        estimatedTime: 25, // In production, calculate based on GPS
        earnings: order.deliveryFee || 50,
      }));

      res.json({
        stats: {
          availableRequests: requests.length,
          activeDeliveries: activeDeliveries.length,
          todayEarnings,
          totalDeliveries,
          rating: ratingData._avg.driverRating || 0,
          totalRatings: ratingData._count.driverRating || 0,
          onlineTime,
          acceptanceRate,
          completionRate,
        },
        requests: formattedRequests,
        activeDeliveries: formattedActiveDeliveries,
        isOnline: driver.isOnline,
        driver: {
          name: driver.user.name,
          phone: driver.user.phone,
          vehicleType: driver.vehicleType,
          vehicleNumber: driver.vehicleNumber,
        },
      });
    } catch (error) {
      console.error('Get driver dashboard error:', error);
      res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
  }

  // Update driver online/offline status
  async updateStatus(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { isOnline } = req.body;

      const driver = await prisma.driver.update({
        where: { id: driverId },
        data: { isOnline },
      });

      // Emit status change event
      eventEmitter.emit('driver:status:changed', {
        driverId,
        isOnline,
        timestamp: new Date(),
      });

      res.json({
        message: `Driver is now ${isOnline ? 'online' : 'offline'}`,
        isOnline: driver.isOnline,
      });
    } catch (error) {
      console.error('Update driver status error:', error);
      res.status(500).json({ error: 'Failed to update status' });
    }
  }

  // Accept delivery request
  async acceptRequest(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { requestId } = req.params;

      // Check if order is still available
      const order = await prisma.order.findFirst({
        where: {
          id: requestId,
          status: 'READY_FOR_PICKUP',
          driverId: null,
        },
        include: {
          vendor: {
            include: {
              user: { select: { name: true } },
            },
          },
          customer: {
            select: { name: true },
          },
        },
      });

      if (!order) {
        return res.status(404).json({ error: 'Order not available' });
      }

      // Assign driver to order
      const updatedOrder = await prisma.order.update({
        where: { id: requestId },
        data: {
          driverId,
          status: 'DRIVER_ASSIGNED',
        },
      });

      // Emit events
      eventEmitter.emit('order:status:changed', {
        orderId: order.id,
        status: 'DRIVER_ASSIGNED',
        customerId: order.customerId,
        vendorId: order.vendorId,
      });

      eventEmitter.emit('order:driver:assigned', {
        orderId: order.id,
        driverId,
        customerId: order.customerId,
        vendorId: order.vendorId,
      });

      res.json({
        message: 'Delivery request accepted',
        delivery: {
          id: order.id,
          orderNumber: order.orderNumber,
          customerName: order.customer.name,
          vendorName: order.vendor.storeName,
          pickupAddress: order.vendor.address || 'Vendor Location',
          deliveryAddress: order.deliveryAddress,
          status: 'DRIVER_ASSIGNED',
          estimatedTime: 25,
          earnings: order.deliveryFee || 50,
        },
      });
    } catch (error) {
      console.error('Accept request error:', error);
      res.status(500).json({ error: 'Failed to accept request' });
    }
  }

  // Reject delivery request
  async rejectRequest(req: Request, res: Response) {
    try {
      // In a production system, track rejections for acceptance rate
      const { requestId } = req.params;
      const driverId = await resolveDriverId(req);
      if (requestId) {
        import('../automation/automation.engine')
          .then(({ emitAutomationEvent }) =>
            emitAutomationEvent(
              'order.paid',
              { orderId: requestId, rejectedByDriverId: driverId },
              { idempotencyKey: `wf-order-paid-auto-assign:reoffer:${requestId}:${driverId}` },
            ),
          )
          .catch(() => undefined);
      }
      res.json({ message: 'Request rejected' });
    } catch (error) {
      console.error('Reject request error:', error);
      res.status(500).json({ error: 'Failed to reject request' });
    }
  }

  // Update delivery status (picked up, on the way, delivered)
  async updateDeliveryStatus(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { deliveryId } = req.params;
      const { status, latitude, longitude } = req.body;

      // Verify driver owns this delivery
      const order = await prisma.order.findFirst({
        where: {
          id: deliveryId,
          driverId,
        },
      });

      if (!order) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      // Update order status
      const updateData: any = { status };

      if (status === 'DELIVERED') {
        updateData.deliveredAt = new Date();
      }

      const updatedOrder = await prisma.order.update({
        where: { id: deliveryId },
        data: updateData,
      });

      // Emit status change event
      eventEmitter.emit('order:status:changed', {
        orderId: order.id,
        status,
        customerId: order.customerId,
        vendorId: order.vendorId,
        driverId,
      });

      // If delivered, emit completion event
      if (status === 'DELIVERED') {
        eventEmitter.emit('delivery:completed', {
          deliveryId,
          driverId,
          earnings: order.deliveryFee || 50,
        });
      }

      res.json({
        message: 'Delivery status updated',
        order: updatedOrder,
      });
    } catch (error) {
      console.error('Update delivery status error:', error);
      res.status(500).json({ error: 'Failed to update status' });
    }
  }

  // Update GPS location (for real-time tracking)
  async updateLocation(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { latitude, longitude, deliveryId } = req.body;

      // Update driver location
      await prisma.driver.update({
        where: { id: driverId },
        data: {
          currentLatitude: latitude,
          currentLongitude: longitude,
          lastLocationUpdate: new Date(),
        },
      });

      // Emit location update event (for customer tracking)
      if (deliveryId) {
        const order = await prisma.order.findFirst({
          where: {
            id: deliveryId,
            driverId,
          },
        });

        if (order) {
          eventEmitter.emit('driver:location:updated', {
            orderId: deliveryId,
            customerId: order.customerId,
            driverId,
            latitude,
            longitude,
            timestamp: new Date(),
          });

          if (Number(req.body?.stationarySeconds || 0) >= 180 || req.body?.offRoute === true) {
            import('../automation/automation.engine')
              .then(({ emitAutomationEvent }) =>
                emitAutomationEvent('rider.stationary_or_off_route', {
                  driverId,
                  orderId: deliveryId,
                  stationarySeconds: Number(req.body?.stationarySeconds || 0),
                  offRoute: Boolean(req.body?.offRoute),
                }),
              )
              .catch(() => undefined);
          }
        }
      }

      res.json({ message: 'Location updated' });
    } catch (error) {
      console.error('Update location error:', error);
      res.status(500).json({ error: 'Failed to update location' });
    }
  }

  // Get earnings summary
  async getEarnings(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { period = 'week' } = req.query;

      let startDate = new Date();
      if (period === 'today') {
        startDate.setHours(0, 0, 0, 0);
      } else if (period === 'week') {
        startDate.setDate(startDate.getDate() - 7);
      } else if (period === 'month') {
        startDate.setMonth(startDate.getMonth() - 1);
      }

      const deliveries = await prisma.order.findMany({
        where: {
          driverId,
          status: 'DELIVERED',
          deliveredAt: {
            gte: startDate,
          },
        },
        orderBy: {
          deliveredAt: 'desc',
        },
      });

      const totalEarnings = deliveries.reduce(
        (sum: number, order: any) => sum + (order.deliveryFee || 0),
        0
      );

      const totalDeliveries = deliveries.length;
      const averageEarning = totalDeliveries > 0 ? totalEarnings / totalDeliveries : 0;

      // Group by date
      const earningsByDate: { [key: string]: number } = {};
      deliveries.forEach((order: any) => {
        const date = order.deliveredAt?.toISOString().split('T')[0] || '';
        earningsByDate[date] = (earningsByDate[date] || 0) + (order.deliveryFee || 0);
      });

      res.json({
        totalEarnings,
        totalDeliveries,
        averageEarning,
        earningsByDate,
        deliveries: deliveries.map((order: any) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          deliveredAt: order.deliveredAt,
          earning: order.deliveryFee,
          distance: 3.5, // In production, calculate actual
        })),
      });
    } catch (error) {
      console.error('Get earnings error:', error);
      res.status(500).json({ error: 'Failed to fetch earnings' });
    }
  }

  // Get delivery history
  async getHistory(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { page = 1, limit = 20 } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const [deliveries, total] = await Promise.all([
        prisma.order.findMany({
          where: {
            driverId,
            status: 'DELIVERED',
          },
          include: {
            customer: {
              select: { name: true },
            },
            vendor: {
              include: {
                user: {
                  select: { name: true },
                },
              },
            },
          },
          orderBy: {
            deliveredAt: 'desc',
          },
          skip,
          take: Number(limit),
        }),
        prisma.order.count({
          where: {
            driverId,
            status: 'DELIVERED',
          },
        }),
      ]);

      res.json({
        deliveries: deliveries.map((order: any) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          customerName: order.customer.user.name,
          vendorName: order.vendor.user.name,
          deliveryAddress: order.deliveryAddress,
          deliveredAt: order.deliveredAt,
          earning: order.deliveryFee,
          customerRating: order.driverRating,
        })),
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error) {
      console.error('Get history error:', error);
      res.status(500).json({ error: 'Failed to fetch history' });
    }
  }

  // Get performance metrics
  async getPerformance(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);

      // Get all delivered orders
      const deliveries = await prisma.order.findMany({
        where: {
          driverId,
          status: 'DELIVERED',
        },
      });

      const totalDeliveries = deliveries.length;

      // Calculate average rating
      const ratingData = await prisma.order.aggregate({
        where: {
          driverId,
          driverRating: {
            not: null,
          },
        },
        _avg: {
          driverRating: true,
        },
      });

      // Calculate on-time delivery rate (simplified)
      const onTimeDeliveries = Math.floor(totalDeliveries * 0.95);
      const onTimeRate = totalDeliveries > 0 ? (onTimeDeliveries / totalDeliveries) * 100 : 0;

      // Last 30 days stats
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentDeliveries = deliveries.filter(
        (d: any) => d.deliveredAt && d.deliveredAt >= thirtyDaysAgo
      );

      const recentEarnings = recentDeliveries.reduce(
        (sum: number, order: any) => sum + (order.deliveryFee || 0),
        0
      );

      res.json({
        totalDeliveries,
        averageRating: ratingData._avg.driverRating || 0,
        onTimeRate,
        last30Days: {
          deliveries: recentDeliveries.length,
          earnings: recentEarnings,
        },
        achievements: [
          { id: 1, name: '100 Deliveries', earned: totalDeliveries >= 100 },
          { id: 2, name: '5 Star Rating', earned: (ratingData._avg.driverRating || 0) >= 4.8 },
          { id: 3, name: '95% On-Time', earned: onTimeRate >= 95 },
        ],
      });
    } catch (error) {
      console.error('Get performance error:', error);
      res.status(500).json({ error: 'Failed to fetch performance data' });
    }
  }

  // Get driver profile
  async getProfile(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);

      const driver = await prisma.driver.findUnique({
        where: { id: driverId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatarUrl: true,
            },
          },
        },
      });

      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({
        user: (driver as any).user,
        vehicleType: driver.vehicleType,
        vehicleNumber: driver.vehicleNumber,
        vehicleModel: driver.vehicleModel,
        licenseNumber: driver.licenseNumber,
        isVerified: driver.isVerified,
        isApproved: driver.isApproved,
        isOnline: driver.isOnline,
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to fetch profile' });
    }
  }

  // Update driver profile
  async updateProfile(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      const { name, phone, vehicleType, vehicleNumber, vehicleModel } = req.body;

      // Update user info
      await prisma.user.update({
        where: { id: req.user!.sub },
        data: {
          name,
          phone,
        },
      });

      // Update driver info
      const driver = await prisma.driver.update({
        where: { id: driverId },
        data: {
          vehicleType,
          vehicleNumber,
          vehicleModel,
        },
      });

      res.json({
        message: 'Profile updated successfully',
        driver,
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }

  async getStats(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) {
        return res.json({ success: true, data: { activeOrders: 0, completedToday: 0, todayEarnings: 0, rating: 5.0 } });
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [activeOrders, todayDeliveries, allDeliveries, driver] = await Promise.all([
        prisma.order.count({
          where: { driverId, status: { in: ['DRIVER_ASSIGNED', 'PICKED_UP', 'ON_THE_WAY', 'OUT_FOR_DELIVERY'] } },
        }),
        prisma.order.findMany({
          where: { driverId, status: 'DELIVERED', deliveredAt: { gte: today } },
          select: { deliveryFee: true, tip: true },
        }),
        prisma.order.findMany({
          where: { driverId, status: 'DELIVERED' },
          select: { deliveryFee: true, tip: true },
        }),
        prisma.driver.findUnique({
          where: { id: driverId },
          select: {
            rating: true,
            isOnline: true,
            isVerified: true,
            isApproved: true,
            user: { select: { status: true, isActive: true } },
          },
        }),
      ]);
      const isDriverVerified = Boolean(
        driver?.isVerified || driver?.isApproved || driver?.user?.status === 'ACTIVE',
      );
      const todayEarnings = todayDeliveries.reduce(
        (sum: number, o: any) => sum + (o.deliveryFee || 0) * 0.8 + (o.tip || 0),
        0,
      );
      const totalEarnings = allDeliveries.reduce(
        (sum: number, o: any) => sum + (o.deliveryFee || 0) * 0.8 + (o.tip || 0),
        0,
      );
      res.json({
        success: true,
        data: {
          activeOrders,
          completedToday: todayDeliveries.length,
          totalDeliveries: allDeliveries.length,
          todayEarnings,
          totalEarnings,
          rating: driver?.rating ?? 5.0,
          isOnline: driver?.isOnline ?? false,
          isVerified: isDriverVerified,
          isApproved: Boolean(driver?.isApproved || driver?.isVerified),
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAssignedOrders(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.json({ success: true, data: [] });
      const orders = await prisma.order.findMany({
        where: { driverId },
        orderBy: { updatedAt: 'desc' },
        take: 50,
        include: {
          vendor: { select: { id: true, storeName: true, address: true } },
          customer: { select: { id: true, name: true, fullName: true, phone: true } },
          items: true,
        },
      });
      res.json({ success: true, data: orders });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAvailableOrders(_req: Request, res: Response) {
    try {
      const orders = await prisma.order.findMany({
        where: { driverId: null, status: { in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'] } },
        orderBy: { placedAt: 'desc' },
        take: 30,
        include: {
          vendor: { select: { id: true, storeName: true, address: true } },
          customer: { select: { id: true, name: true, fullName: true, phone: true } },
          items: true,
        },
      });
      res.json({ success: true, data: orders });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async acceptOrder(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const { orderId } = req.params;
      const updated = await prisma.order.update({
        where: { id: orderId },
        data: { driverId, status: 'DRIVER_ASSIGNED' },
      });
      publishRealtime({ type: 'order.status', userId: updated.customerId, data: { orderId, status: 'DRIVER_ASSIGNED' } });
      publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: 'DRIVER_ASSIGNED' } });
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async markPickedUp(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const { orderId } = req.params;
      const order = await prisma.order.findFirst({ where: { id: orderId, driverId } });
      if (!order) return res.status(404).json({ success: false, error: 'Assigned order not found' });

      const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'OUT_FOR_DELIVERY', pickedUpAt: new Date() },
      });
      await prisma.orderStatusHistory.create({
        data: { orderId, fromStatus: order.status, toStatus: 'OUT_FOR_DELIVERY', changedBy: req.user!.sub },
      }).catch(() => undefined);

      publishRealtime({ type: 'order.status', userId: updated.customerId, data: { orderId, status: 'OUT_FOR_DELIVERY' } });
      publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: 'OUT_FOR_DELIVERY' } });
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async markDelivered(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const { orderId } = req.params;
      const order = await prisma.order.findFirst({ where: { id: orderId, driverId } });
      if (!order) return res.status(404).json({ success: false, error: 'Assigned order not found' });

      const deliveredAt = new Date();
      const actualDeliveryMinutes = order.placedAt
        ? Math.max(1, Math.round(((deliveredAt.getTime() - order.placedAt.getTime()) / 60000) * 10) / 10)
        : null;

      const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'DELIVERED', deliveredAt, actualDeliveryMinutes },
      });
      await prisma.orderStatusHistory.create({
        data: { orderId, fromStatus: order.status, toStatus: 'DELIVERED', changedBy: req.user!.sub },
      }).catch(() => undefined);

      publishRealtime({ type: 'order.status', userId: updated.customerId, data: { orderId, status: 'DELIVERED' } });
      publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: 'DELIVERED' } });
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getDocuments(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.json({ success: true, data: [] });
      const docs = await prisma.driverDocument.findMany({
        where: { driverId },
        orderBy: { updatedAt: 'desc' },
      });
      res.json({ success: true, data: docs });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createDocument(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const { name, type, fileSize, dataUrl, expiryDate, required } = req.body || {};
      if (!type || !dataUrl) {
        return res.status(400).json({ success: false, error: 'Document type and file data are required' });
      }
      const doc = await prisma.driverDocument.create({
        data: {
          driverId,
          name: String(name || type),
          type: String(type),
          status: 'pending',
          fileSize: fileSize ? String(fileSize) : null,
          dataUrl: String(dataUrl),
          required: Boolean(required),
          ...(expiryDate ? { expiryDate: new Date(expiryDate) } : {}),
        },
      });
      res.status(201).json({ success: true, data: doc });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateDocument(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const { docId } = req.params;
      const existing = await prisma.driverDocument.findFirst({ where: { id: docId, driverId } });
      if (!existing) return res.status(404).json({ success: false, error: 'Document not found' });
      const { fileSize, dataUrl, expiryDate } = req.body || {};
      const updated = await prisma.driverDocument.update({
        where: { id: docId },
        data: {
          status: 'pending',
          uploadDate: new Date(),
          ...(fileSize ? { fileSize: String(fileSize) } : {}),
          ...(dataUrl ? { dataUrl: String(dataUrl) } : {}),
          ...(expiryDate ? { expiryDate: new Date(expiryDate) } : {}),
        },
      });
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getPayouts(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.json({ success: true, data: [] });
      const payouts = await prisma.payout.findMany({
        where: { driverId },
        orderBy: { requestedAt: 'desc' },
        take: 50,
      });
      res.json({ success: true, data: payouts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async requestPayout(req: Request, res: Response) {
    try {
      const driverId = await resolveDriverId(req);
      if (!driverId) return res.status(404).json({ success: false, error: 'Driver profile not found' });
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount < 500) {
        return res.status(400).json({ success: false, error: 'Minimum payout is 500 ETB' });
      }
      const rawMethod = String(req.body?.method || 'TELEBIRR').toUpperCase();
      const validMethods = new Set(['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'CASH_ON_DELIVERY']);
      const method = (validMethods.has(rawMethod) ? rawMethod : 'TELEBIRR') as
        | 'TELEBIRR'
        | 'CBE_BIRR'
        | 'CHAPA'
        | 'CASH_ON_DELIVERY';

      const [deliveredOrders, existingPayouts] = await Promise.all([
        prisma.order.findMany({
          where: { driverId, status: 'DELIVERED' },
          select: { deliveryFee: true, tip: true },
        }),
        prisma.payout.aggregate({
          where: { driverId, status: { in: ['REQUESTED', 'PROCESSING', 'COMPLETED'] } },
          _sum: { amount: true },
        }),
      ]);
      const earned = deliveredOrders.reduce(
        (sum: number, o: any) => sum + (o.deliveryFee || 0) * 0.8 + (o.tip || 0),
        0,
      );
      const available = Math.max(0, earned - (existingPayouts._sum.amount || 0));
      if (amount > available) {
        return res.status(400).json({ success: false, error: 'Amount exceeds your available balance' });
      }

      const payout = await prisma.payout.create({
        data: {
          recipientId: req.user!.sub,
          driverId,
          amount,
          method,
          status: 'REQUESTED',
        },
      });
      res.status(201).json({ success: true, data: payout });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new DriverController();
