import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

/**
 * Get admin dashboard statistics
 */
export async function getAdminStats(req: Request, res: Response) {
  try {
    const [totalUsers, totalVendors, totalDrivers, totalOrders, pendingOrders, totalRevenue] = await Promise.all([
      // Total users
      prisma.user.count(),
      // Total vendors
      prisma.user.count({ where: { role: 'VENDOR' } }),
      // Total drivers
      prisma.user.count({ where: { role: 'DRIVER' } }),
      // Total orders
      prisma.order.count(),
      // Pending orders
      prisma.order.count({
        where: { status: { in: ['PENDING', 'CONFIRMED'] } },
      }),
      // Total revenue
      prisma.order.aggregate({
        where: { paymentStatus: 'COMPLETED' },
        _sum: { total: true },
      }),
    ]);

    res.json({
      totalUsers,
      totalVendors,
      totalDrivers,
      totalOrders,
      pendingOrders,
      totalRevenue: totalRevenue._sum.total || 0,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Get all users with filtering
 */
export async function getAllUsers(req: Request, res: Response) {
  try {
    const { role, status, search } = req.query;

    const where: any = {};

    if (role && role !== 'all') {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { fullName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ users });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Update user role
 */
export async function updateUserRole(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['CUSTOMER', 'VENDOR', 'DRIVER', 'ADMIN'].includes(role)) {
      throw new AppError(400, 'Invalid role');
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Update user status (activate/deactivate)
 */
export async function updateUserStatus(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { 
        isActive,
        status: isActive ? 'ACTIVE' : 'SUSPENDED',
      },
    });

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Delete user
 */
export async function deleteUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const adminId = req.user!.sub;

    // Prevent self-deletion
    if (userId === adminId) {
      throw new AppError(400, 'Cannot delete your own account');
    }

    // Soft delete
    await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        isActive: false,
        status: 'DELETED',
      },
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Get all orders (admin view)
 */
export async function getAllOrders(req: Request, res: Response) {
  try {
    const { status, vendorId, page = '1', limit = '50' } = req.query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: {
            select: {
              name: true,
              fullName: true,
              phone: true,
              email: true,
            },
          },
          vendor: {
            select: {
              storeName: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  name: true,
                },
              },
            },
          },
          payment: true,
          address: true,
        },
        orderBy: { placedAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.order.count({ where }),
    ]);

    // Fetch driver info separately for orders that have driverId
    const ordersWithDrivers = await Promise.all(
      orders.map(async (order) => {
        if (!order.driverId) return order;
        
        const user = await prisma.user.findUnique({
          where: { id: order.driverId },
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        });
        
        return {
          ...order,
          driver: user,
        };
      })
    );

    res.json({ 
      orders: ordersWithDrivers, 
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Get available drivers
 */
export async function getAvailableDrivers(req: Request, res: Response) {
  try {
    const drivers = await prisma.driver.findMany({
      where: {
        isOnline: true,
        isVerified: true,
        user: {
          status: 'ACTIVE',
          isActive: true,
          role: 'DRIVER',
        },
      },
      select: {
        id: true,
        userId: true,
        vehicleType: true,
        licensePlate: true,
        isOnline: true,
        latitude: true,
        longitude: true,
        totalDeliveries: true,
        rating: true,
        user: {
          select: {
            fullName: true,
            phone: true,
            email: true,
          },
        },
      },
      orderBy: {
        totalDeliveries: 'desc',
      },
    });

    // Count active deliveries for each driver
    const driversWithCount = await Promise.all(
      drivers.map(async (driver) => {
        const activeDeliveries = await prisma.order.count({
          where: {
            driverId: driver.userId,
            status: {
              in: ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'],
            },
          },
        });
        
        return {
          id: driver.userId,
          fullName: driver.user.fullName,
          phone: driver.user.phone,
          email: driver.user.email,
          driver: {
            id: driver.id,
            vehicleType: driver.vehicleType,
            licensePlate: driver.licensePlate,
            isOnline: driver.isOnline,
            latitude: driver.latitude,
            longitude: driver.longitude,
            totalDeliveries: driver.totalDeliveries,
            rating: driver.rating,
          },
          _count: {
            ordersAsDriver: activeDeliveries,
          },
        };
      })
    );

    res.json({ drivers: driversWithCount });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Assign driver to order
 */
export async function assignDriver(req: Request, res: Response) {
  try {
    const { orderId } = req.params;
    const { driverId } = req.body;
    const adminId = req.user!.sub;

    if (!driverId) {
      throw new AppError(400, 'Driver ID is required');
    }

    // Check driver exists and is available
    const driver = await prisma.driver.findFirst({
      where: {
        userId: driverId,
      },
      include: {
        user: {
          select: {
            status: true,
            isActive: true,
            fullName: true,
          },
        },
      },
    });

    if (!driver) {
      throw new AppError(404, 'Driver not found');
    }

    if (!driver.user.isActive || driver.user.status !== 'ACTIVE') {
      throw new AppError(400, 'Driver is not active');
    }

    if (!driver.isOnline) {
      throw new AppError(400, 'Driver is not online');
    }

    // Check driver's current load
    const activeDeliveries = await prisma.order.count({
      where: {
        driverId,
        status: {
          in: ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'],
        },
      },
    });

    if (activeDeliveries >= 3) {
      throw new AppError(400, 'Driver has too many active deliveries');
    }

    // Update order
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        driverId,
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
      include: {
        customer: {
          select: {
            name: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    // Create status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: 'PENDING',
        toStatus: 'CONFIRMED',
        reason: `Driver assigned by admin: ${driver.user.fullName}`,
      },
    });

    res.json({ success: true, order });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Unassign driver from order
 */
export async function unassignDriver(req: Request, res: Response) {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        driverId: null,
      },
    });

    // Create status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status,
        toStatus: order.status,
        reason: 'Driver unassigned by admin',
      },
    });

    res.json({ success: true, order });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Force update order status
 */
export async function forceUpdateStatus(req: Request, res: Response) {
  try {
    const { orderId } = req.params;
    const { status, reason } = req.body;

    if (!status) {
      throw new AppError(400, 'Status is required');
    }

    const validStatuses = [
      'PENDING', 'CONFIRMED', 'PREPARING', 
      'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'
    ];

    if (!validStatuses.includes(status)) {
      throw new AppError(400, 'Invalid status');
    }

    // Get current order status
    const currentOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true },
    });

    if (!currentOrder) {
      throw new AppError(404, 'Order not found');
    }

    const updateData: any = { status };

    // Set timestamps based on status
    if (status === 'CONFIRMED' && !updateData.confirmedAt) {
      updateData.confirmedAt = new Date();
    } else if (status === 'DELIVERED') {
      updateData.deliveredAt = new Date();
    } else if (status === 'CANCELLED') {
      updateData.cancelledAt = new Date();
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
    });

    // Create status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: currentOrder.status,
        toStatus: status as any,
        reason: reason || 'Status updated by admin',
      },
    });

    res.json({ success: true, order });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Get order tracking details
 */
export async function getOrderTracking(req: Request, res: Response) {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        address: true,
      },
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    let driverInfo = null;
    if (order.driverId) {
      const driver = await prisma.driver.findUnique({
        where: { userId: order.driverId },
        select: {
          id: true,
          userId: true,
          isOnline: true,
          latitude: true,
          longitude: true,
          user: {
            select: {
              fullName: true,
              phone: true,
            },
          },
        },
      });
      
      if (driver) {
        driverInfo = {
          id: driver.id,
          userId: driver.userId,
          user: driver.user,
          isOnline: driver.isOnline,
          latitude: driver.latitude,
          longitude: driver.longitude,
        };
      }
    }

    // Get tracking history
    const tracking = order.driverId ? await prisma.deliveryTracking.findMany({
      where: {
        driverId: order.driverId,
        recordedAt: {
          gte: order.placedAt,
        },
      },
      orderBy: { recordedAt: 'desc' },
      take: 50,
    }) : [];

    res.json({ 
      order: {
        ...order,
        driver: driverInfo,
      },
      tracking,
      currentLocation: driverInfo ? {
        latitude: driverInfo.latitude,
        longitude: driverInfo.longitude,
      } : null,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
