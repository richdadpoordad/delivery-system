import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

/**
 * Get vendor dashboard statistics
 */
export async function getVendorStats(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new AppError(404, 'Vendor profile not found');
    }

    // Get statistics
    const [totalOrders, pendingOrders, totalRevenue, todayRevenue] = await Promise.all([
      // Total orders
      prisma.order.count({
        where: { vendorId: vendor.id },
      }),
      // Pending orders
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          status: { in: ['PENDING', 'CONFIRMED', 'PREPARING'] },
        },
      }),
      // Total revenue
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
      }),
      // Today's revenue
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          paymentStatus: 'COMPLETED',
          placedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        _sum: { total: true },
      }),
    ]);

    res.json({
      totalOrders,
      pendingOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      todayRevenue: todayRevenue._sum.total || 0,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Get vendor products
 */
export async function getVendorProducts(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new AppError(404, 'Vendor profile not found');
    }

    const products = await prisma.product.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ products });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Update product availability
 */
export async function updateProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.params;
    const { isAvailable } = req.body;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new AppError(404, 'Vendor profile not found');
    }

    // Verify product belongs to vendor
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        vendorId: vendor.id,
      },
    });

    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: { isAvailable },
    });

    res.json({ success: true, product: updated });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
