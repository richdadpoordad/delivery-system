import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { publishRealtime } from '../../lib/realtime';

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

    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const [statusGroups, deliveredToday, revenueToday] = await Promise.all([
      prisma.order.groupBy({ by: ['status'], _count: { status: true } }),
      prisma.order.count({ where: { status: 'DELIVERED', deliveredAt: { gte: dayStart } } }),
      prisma.order.aggregate({
        where: { paymentStatus: 'COMPLETED', updatedAt: { gte: dayStart } },
        _sum: { total: true },
      }),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const g of statusGroups) statusCounts[g.status] = g._count.status;

    res.json({
      totalUsers,
      totalVendors,
      totalDrivers,
      totalOrders,
      pendingOrders,
      deliveredToday,
      revenueToday: revenueToday._sum.total || 0,
      statusCounts,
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
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = users.map((u: any) => ({
      ...u,
      ordersCount: u._count?.orders || 0,
    }));

    res.json({ users: mapped });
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
 * Get the full order history for one customer (admin view).
 */
export async function getUserOrders(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    const orders = await prisma.order.findMany({
      where: { customerId: userId },
      include: {
        vendor: { select: { storeName: true } },
        items: { include: { product: { select: { name: true } } } },
        payment: true,
        address: true,
        driver: {
          select: {
            id: true,
            user: { select: { fullName: true, name: true, phone: true } },
          },
        },
      },
      orderBy: { placedAt: 'desc' },
    });

    res.json({ success: true, orders });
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
          driver: {
            select: {
              id: true,
              isOnline: true,
              user: {
                select: {
                  id: true,
                  fullName: true,
                  name: true,
                  phone: true,
                },
              },
            },
          },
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
 * List all drivers (admin fleet view)
 */
export async function getAdminDrivers(req: Request, res: Response) {
  try {
    const drivers = await prisma.driver.findMany({
      include: {
        user: { select: { id: true, fullName: true, name: true, phone: true, email: true, status: true, isActive: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const result = await Promise.all(
      drivers.map(async (d) => {
        const [activeDeliveries, completedDeliveries] = await Promise.all([
          prisma.order.count({
            where: { driverId: d.id, status: { in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'] } },
          }),
          prisma.order.count({ where: { driverId: d.id, status: 'DELIVERED' } }),
        ]);
        return {
          id: d.userId,
          driverId: d.id,
          fullName: d.user.fullName || d.user.name,
          phone: d.user.phone,
          email: d.user.email,
          driver: {
            id: d.id,
            vehicleType: d.vehicleType,
            licensePlate: d.licensePlate,
            isOnline: d.isOnline,
            isVerified: d.isVerified,
            rating: d.rating,
            totalDeliveries: d.totalDeliveries,
            latitude: d.latitude,
            longitude: d.longitude,
          },
          activeDeliveries,
          completedDeliveries,
          userStatus: d.user.status,
          isActive: d.user.isActive,
        };
      })
    );

    res.json({ drivers: result });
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

    if (!driverId) {
      throw new AppError(400, 'Driver ID is required');
    }

    const existingOrder = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existingOrder) {
      throw new AppError(404, 'Order not found');
    }

    // Check driver exists (accept either Driver.id or User.id)
    let driver = await prisma.driver.findFirst({
      where: {
        OR: [{ id: driverId }, { userId: driverId }],
      },
      include: {
        user: {
          select: {
            status: true,
            isActive: true,
            fullName: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    // Auto-create Driver profile if User exists with DRIVER role but lacks Driver row
    if (!driver) {
      const driverUser = await prisma.user.findUnique({
        where: { id: driverId },
        select: { id: true, role: true, status: true, isActive: true, fullName: true, name: true, phone: true },
      });
      if (driverUser && ['DRIVER', 'COURIER', 'DELIVERY_WORKER'].includes(driverUser.role)) {
        driver = await prisma.driver.create({
          data: {
            userId: driverUser.id,
            vehicleType: 'MOTORCYCLE',
            isOnline: true,
          },
          include: {
            user: {
              select: {
                status: true,
                isActive: true,
                fullName: true,
                name: true,
                phone: true,
              },
            },
          },
        });
      }
    }

    if (!driver) {
      throw new AppError(404, 'Driver not found');
    }

    if (!driver.user.isActive || driver.user.status !== 'ACTIVE') {
      throw new AppError(400, 'Driver account is not active');
    }

    const nextStatus =
      existingOrder.status === 'PENDING' ? 'CONFIRMED' : existingOrder.status;

    // Atomic assignment: load check, conditional claim and history all in one
    // transaction. Two concurrent admins cannot both claim the same order.
    const order = await prisma.$transaction(async (tx) => {
      const activeDeliveries = await tx.order.count({
        where: {
          driverId: driver.id,
          status: {
            in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'],
          },
        },
      });
      if (activeDeliveries >= 5) {
        throw new AppError(400, 'Driver has too many active deliveries');
      }

      const claimed = await tx.order.updateMany({
        where: {
          id: orderId,
          OR: [{ driverId: null }, { driverId: driver.id }],
        },
        data: {
          driverId: driver.id,
          status: nextStatus,
          confirmedAt: existingOrder.confirmedAt || new Date(),
        },
      });
      if (claimed.count === 0) {
        throw new AppError(409, 'Order is already assigned to another driver');
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: existingOrder.status,
          toStatus: nextStatus,
          reason: `Driver assigned by admin: ${driver.user.fullName || driver.user.name || 'Driver'}`,
        },
      });

      return tx.order.findUnique({
        where: { id: orderId },
        include: {
          customer: { select: { name: true, email: true, fullName: true } },
          driver: {
            include: {
              user: { select: { id: true, fullName: true, name: true, phone: true } },
            },
          },
        },
      });
    });

    const { ensureOrderThread } = await import('../messages/messages.service');
    ensureOrderThread(orderId).catch(() => undefined);

    if (order) {
      publishRealtime({ type: 'order.status', userId: driver.userId, data: { orderId, status: nextStatus } });
      publishRealtime({ type: 'notification.new', userId: driver.userId, data: { orderId } });
      publishRealtime({ type: 'order.status', userId: existingOrder.customerId, data: { orderId, status: nextStatus } });
      publishRealtime({ type: 'order.status', role: 'ADMIN', data: { orderId, status: nextStatus } });
    }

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
        where: { id: order.driverId },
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

// ══════════════════════════════════════════════════════════════════════════════
// VENDORS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function getAdminVendors(req: Request, res: Response) {
  try {
    const { search, status } = req.query;

    const where: any = {};
    if (search) {
      where.OR = [
        { storeName: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { category: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (status === 'OPEN') where.isOpen = true;
    if (status === 'CLOSED') where.isOpen = false;

    const vendors = await prisma.vendor.findMany({
      where,
      include: {
        user: { select: { id: true, status: true, isActive: true, phone: true } },
        _count: { select: { products: true, orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      vendors: vendors.map((v) => ({
        id: v.id,
        name: v.storeName,
        category: v.category || 'Food & Delivery',
        subcity: v.city,
        phone: v.phone || v.user?.phone || '',
        email: v.email || '',
        status:
          v.user?.status === 'SUSPENDED' || !v.user?.isActive
            ? 'SUSPENDED'
            : v.isOpen
              ? 'OPEN'
              : 'CLOSED',
        commissionRate: v.commissionRate,
        rating: v.rating,
        reviewsCount: v.reviewCount,
        totalOrders: v._count.orders,
        productCount: v._count.products,
        isFeatured: v.isFeatured,
        isVerified: v.isVerified,
        createdAt: v.createdAt,
      })),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function getAdminVendor(req: Request, res: Response) {
  try {
    const vendor = await prisma.vendor.findUnique({
      where: { id: req.params.vendorId },
      include: {
        user: { select: { id: true, fullName: true, name: true, email: true, phone: true, status: true, isActive: true } },
        products: { take: 50, orderBy: { createdAt: 'desc' } },
        orders: { take: 20, orderBy: { placedAt: 'desc' } },
      },
    });
    if (!vendor) throw new AppError(404, 'Vendor not found');
    res.json({ vendor });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateVendorStatus(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    const { status } = req.body;
    const normalized = String(status || '').toUpperCase();

    const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor) throw new AppError(404, 'Vendor not found');

    const data: any = {};
    if (normalized === 'OPEN' || normalized === 'ACTIVE' || normalized === 'APPROVED') {
      data.isOpen = true;
      data.isVerified = true;
    } else if (normalized === 'CLOSED') {
      data.isOpen = false;
    } else if (normalized === 'SUSPENDED') {
      data.isOpen = false;
      data.isVerified = false;
    } else {
      throw new AppError(400, 'Invalid vendor status');
    }

    const [updated] = await prisma.$transaction([
      prisma.vendor.update({ where: { id: vendorId }, data }),
      ...(normalized === 'SUSPENDED'
        ? [prisma.user.update({ where: { id: vendor.userId }, data: { status: 'SUSPENDED', isActive: false } })]
        : normalized === 'OPEN' || normalized === 'ACTIVE' || normalized === 'APPROVED'
          ? [prisma.user.update({ where: { id: vendor.userId }, data: { status: 'ACTIVE', isActive: true } })]
          : []),
    ]);

    res.json({ success: true, vendor: updated });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateVendorFeatured(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    const { isFeatured } = req.body;
    const vendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: { isFeatured: Boolean(isFeatured) },
    });
    res.json({ success: true, vendor });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateVendorCommission(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    const { commissionRate } = req.body;
    const rate = Number(commissionRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      throw new AppError(400, 'Commission rate must be between 0 and 100');
    }
    const vendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: { commissionRate: rate },
    });
    res.json({ success: true, vendor });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// CATALOG / PRODUCTS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function getAdminProducts(req: Request, res: Response) {
  try {
    const { search, vendorId, flagged, available } = req.query;

    const where: any = {};
    if (vendorId) where.vendorId = vendorId;
    if (flagged === 'true') where.isFlagged = true;
    if (available === 'true') where.isAvailable = true;
    if (available === 'false') where.isAvailable = false;
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { vendor: { storeName: { contains: search as string, mode: 'insensitive' } } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        vendor: { select: { id: true, storeName: true } },
        category: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    res.json({
      products: products.map((p) => ({
        id: p.id,
        vendorId: p.vendorId,
        categoryId: p.categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        imageUrl: p.imageUrl,
        imageUrls: p.imageUrls || [],
        tags: p.tags || [],
        isAvailable: p.isAvailable,
        isFeatured: p.isFeatured,
        isModerated: p.isModerated,
        isFlagged: p.isFlagged,
        flagReason: p.flagReason,
        orderCount: p.orderCount,
        sortOrder: p.sortOrder,
        stock: p.stock,
        reservedStock: p.reservedStock,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        vendor: p.vendor
          ? { id: p.vendor.id, storeName: p.vendor.storeName }
          : undefined,
        category: p.category
          ? { id: p.category.id, name: p.category.name }
          : undefined,
      })),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Admin-created product for any vendor.
 */
export async function createAdminProduct(req: Request, res: Response) {
  try {
    const {
      vendorId,
      name,
      description,
      price,
      discountPrice,
      categoryId,
      stock,
      imageUrl,
      tags,
      isAvailable,
    } = req.body;

    if (!vendorId || !name || price === undefined) {
      throw new AppError(400, 'Vendor, product name and price are required');
    }

    const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor) throw new AppError(404, 'Vendor not found');

    const product = await prisma.product.create({
      data: {
        vendorId,
        name: String(name).trim(),
        description: description ? String(description).trim() : null,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        categoryId: categoryId || null,
        stock: stock ? Number(stock) : 0,
        imageUrl: imageUrl || null,
        imageUrls: imageUrl ? [imageUrl] : [],
        tags: tags || [],
        isAvailable: isAvailable !== false,
      },
      include: { vendor: { select: { id: true, storeName: true } }, category: true },
    });

    res.status(201).json({ success: true, product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function getAdminProduct(req: Request, res: Response) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.productId },
      include: {
        vendor: { select: { id: true, storeName: true } },
        category: true,
      },
    });
    if (!product) throw new AppError(404, 'Product not found');
    res.json({ product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateAdminProduct(req: Request, res: Response) {
  try {
    const { productId } = req.params;
    const { name, description, price, discountPrice, isAvailable, isFeatured, categoryId } = req.body;

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = Number(price);
    if (discountPrice !== undefined) data.discountPrice = discountPrice === null ? null : Number(discountPrice);
    if (isAvailable !== undefined) data.isAvailable = Boolean(isAvailable);
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
    if (categoryId !== undefined) data.categoryId = categoryId || null;

    const product = await prisma.product.update({ where: { id: productId }, data });
    res.json({ success: true, product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function approveAdminProduct(req: Request, res: Response) {
  try {
    const { productId } = req.params;
    const product = await prisma.product.update({
      where: { id: productId },
      data: { isAvailable: true, isModerated: true, isFlagged: false, flagReason: null },
    });
    res.json({ success: true, product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function flagAdminProduct(req: Request, res: Response) {
  try {
    const { productId } = req.params;
    const { reason } = req.body;
    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        isFlagged: true,
        flagReason: reason || 'Flagged by admin',
        isAvailable: false,
        isModerated: false,
      },
    });
    res.json({ success: true, product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function deleteAdminProduct(req: Request, res: Response) {
  try {
    await prisma.product.delete({ where: { id: req.params.productId } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// DRIVER FLEET STATUS
// ══════════════════════════════════════════════════════════════════════════════

export async function updateDriverOnlineStatus(req: Request, res: Response) {
  try {
    const { driverId } = req.params;
    const { isOnline } = req.body;

    const driver = await prisma.driver.findFirst({
      where: { OR: [{ id: driverId }, { userId: driverId }] },
    });
    if (!driver) throw new AppError(404, 'Driver not found');

    const updated = await prisma.driver.update({
      where: { id: driver.id },
      data: { isOnline: Boolean(isOnline), lastSeenAt: new Date() },
    });
    await prisma.auditLog.create({
      data: {
        actorId: req.user!.sub,
        action: 'COURIER_STATUS_UPDATE',
        resource: `Driver:${driver.id}`,
        payload: { isOnline: Boolean(isOnline) } as any,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });
    res.json({ success: true, driver: updated });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Real admin/system audit trail from the database.
 */
export async function getAuditLogs(req: Request, res: Response) {
  try {
    const limit = Math.min(200, Math.max(1, parseInt(String(req.query.limit || '50'), 10)));
    const logs = await prisma.auditLog.findMany({
      include: { actor: { select: { id: true, name: true, fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    res.json({
      success: true,
      logs: logs.map((log) => ({
        id: log.id,
        adminName: log.actor?.fullName || log.actor?.name || log.actor?.email || 'System',
        action: log.action,
        targetType: log.resource.split(':')[0] || 'SYSTEM',
        targetId: log.resource.split(':')[1] || '',
        details: log.payload ? JSON.stringify(log.payload) : log.action,
        ipAddress: log.ipAddress || undefined,
        severity: log.severity,
        createdAt: log.createdAt,
      })),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Approve or reject a delivery worker/driver account.
 */
export async function verifyDriver(req: Request, res: Response) {
  try {
    const { driverId } = req.params;
    const isVerified = req.body?.isVerified !== false;
    const driver = await prisma.driver.findUnique({ where: { id: driverId }, select: { id: true, userId: true, isVerified: true } });
    if (!driver) throw new AppError(404, 'Driver not found');

    const updated = await prisma.driver.update({
      where: { id: driverId },
      data: { isVerified },
      include: { user: { select: { id: true, fullName: true, name: true, email: true, phone: true } } },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.sub,
        action: isVerified ? 'DRIVER_APPROVED' : 'DRIVER_REJECTED',
        resource: `Driver:${driver.id}`,
        payload: { isVerified, userId: driver.userId } as any,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    }).catch(() => undefined);

    try {
      await prisma.notification.create({
        data: {
          userId: driver.userId,
          type: 'SYSTEM' as any,
          title: isVerified ? 'Driver account approved' : 'Driver account not approved',
          body: isVerified
            ? 'Your delivery account has been approved. You can now go online and accept deliveries.'
            : 'Your delivery account was not approved. Please contact support or update your documents.',
          data: { driverId: driver.id, isVerified } as any,
        },
      });
    } catch {}

    res.json({ success: true, driver: updated });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
