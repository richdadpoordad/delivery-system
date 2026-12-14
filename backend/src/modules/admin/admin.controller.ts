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
          driver: {
            select: {
              id: true,
              fullName: true,
              phone: true,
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

    res.json({ 
      orders, 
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
    const drivers = await prisma.user.findMany({
      where: {
        role: 'DRIVER',
        status: 'ACTIVE',
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        driver: {
          select: {
            id: true,
            vehicleType: true,
            vehicleNumber: true,
            isOnline: true,
            isAvailable: true,
            currentLatitude: true,
            currentLongitude: true,
            totalDeliveries: true,
            rating: true,
          },
        },
        _count: {
          select: {
            ordersAsDriver: {
              where: {
                status: {
                  in: ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'],
                },
              },
            },
          },
        },
      },
      orderBy: {
        driver: {
          totalDeliveries: 'desc',
        },
      },
    });

    // Filter only online drivers
    const onlineDrivers = drivers.filter(d => d.driver?.isOnline);

    res.json({ drivers: onlineDrivers });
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
        driver: {
          select: {
            fullName: true,
            phone: true,
          },
        },
        customer: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Create status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId,
        status: 'CONFIRMED',
        notes: `Driver assigned by admin: ${driver.user}`,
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
        status: order.status,
        notes: 'Driver unassigned by admin',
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
        status,
        notes: reason || 'Status updated by admin',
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
        driver: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                fullName: true,
                phone: true,
              },
            },
            currentLatitude: true,
            currentLongitude: true,
            isOnline: true,
          },
        },
        address: true,
      },
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    // Get tracking history
    const tracking = await prisma.deliveryTracking.findMany({
      where: {
        driverId: order.driver?.userId,
        recordedAt: {
          gte: order.placedAt,
        },
      },
      orderBy: { recordedAt: 'desc' },
      take: 50,
    });

    res.json({ 
      order,
      tracking,
      currentLocation: order.driver ? {
        latitude: order.driver.currentLatitude,
        longitude: order.driver.currentLongitude,
      } : null,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
