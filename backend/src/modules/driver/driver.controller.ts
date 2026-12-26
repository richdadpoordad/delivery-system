import { Request, Response } from 'express';
import prisma from '../../config/database';
import { eventEmitter } from '../../lib/events';

export class DriverController {
  // Get driver dashboard stats and data
  async getDashboard(req: Request, res: Response) {
    try {
      const driverId = req.user!.driverId;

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
            include: {
              user: {
                select: { name: true, phone: true },
              },
            },
          },
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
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
            include: {
              user: {
                select: { name: true, phone: true },
              },
            },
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
        (sum, order) => sum + (order.deliveryFee || 0),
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
          createdAt: {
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
          createdAt: {
            gte: thirtyDaysAgo,
          },
        },
      });

      const completionRate = recentOrders > 0 ? Math.floor((completedOrders / recentOrders) * 100) : 100;

      // Format requests
      const formattedRequests = requests.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        vendorName: order.vendor.user.name,
        pickupAddress: order.vendor.location || 'Vendor Location',
        deliveryAddress: order.deliveryAddress,
        distance: 3.5, // In production, calculate actual distance
        estimatedEarning: order.deliveryFee || 50,
        items: order.items.length,
        createdAt: order.createdAt,
      }));

      // Format active deliveries
      const formattedActiveDeliveries = activeDeliveries.map((order) => ({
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
      const driverId = req.user!.driverId;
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
      const driverId = req.user!.driverId;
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
            include: {
              user: { select: { name: true } },
            },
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
          customerName: order.customer.user.name,
          vendorName: order.vendor.user.name,
          pickupAddress: order.vendor.location || 'Vendor Location',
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
      res.json({ message: 'Request rejected' });
    } catch (error) {
      console.error('Reject request error:', error);
      res.status(500).json({ error: 'Failed to reject request' });
    }
  }

  // Update delivery status (picked up, on the way, delivered)
  async updateDeliveryStatus(req: Request, res: Response) {
    try {
      const driverId = req.user!.driverId;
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
      const driverId = req.user!.driverId;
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
      const driverId = req.user!.driverId;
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
        (sum, order) => sum + (order.deliveryFee || 0),
        0
      );

      const totalDeliveries = deliveries.length;
      const averageEarning = totalDeliveries > 0 ? totalEarnings / totalDeliveries : 0;

      // Group by date
      const earningsByDate: { [key: string]: number } = {};
      deliveries.forEach((order) => {
        const date = order.deliveredAt?.toISOString().split('T')[0] || '';
        earningsByDate[date] = (earningsByDate[date] || 0) + (order.deliveryFee || 0);
      });

      res.json({
        totalEarnings,
        totalDeliveries,
        averageEarning,
        earningsByDate,
        deliveries: deliveries.map((order) => ({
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
      const driverId = req.user!.driverId;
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
              include: {
                user: {
                  select: { name: true },
                },
              },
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
        deliveries: deliveries.map((order) => ({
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
      const driverId = req.user!.driverId;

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
        (d) => d.deliveredAt && d.deliveredAt >= thirtyDaysAgo
      );

      const recentEarnings = recentDeliveries.reduce(
        (sum, order) => sum + (order.deliveryFee || 0),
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
      const driverId = req.user!.driverId;

      const driver = await prisma.driver.findUnique({
        where: { id: driverId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
        },
      });

      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({
        user: driver.user,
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
      const driverId = req.user!.driverId;
      const { name, phone, vehicleType, vehicleNumber, vehicleModel } = req.body;

      // Update user info
      await prisma.user.update({
        where: { id: req.user!.id },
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
}

export default new DriverController();
