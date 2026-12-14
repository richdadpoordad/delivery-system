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
    const { status, vendorId } = req.query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    const orders = await prisma.order.findMany({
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
      },
      orderBy: { placedAt: 'desc' },
      take: 100,
    });

    res.json({ orders });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
