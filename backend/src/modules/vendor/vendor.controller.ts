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

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = await prisma.order.count({
      where: { vendorId: vendor.id, placedAt: { gte: todayStart } },
    });

    const payload = {
      totalOrders,
      pendingOrders,
      todayOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      todayRevenue: todayRevenue._sum.total || 0,
      isOpen: vendor.isOpen,
      storeName: vendor.storeName,
      avgPrepTime: vendor.avgPrepTime,
    };

    res.json({ success: true, ...payload, data: payload });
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
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ products });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Create a new product
 */
export async function createProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const {
      name,
      description,
      price,
      discountPrice,
      stock,
      imageUrl,
      imageUrls,
      tags,
      isAvailable,
      categoryId,
    } = req.body;

    if (!name || !price) {
      throw new AppError(400, 'Product name and price are required');
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new AppError(404, 'Vendor profile not found');
    }

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: name.trim(),
        description: description?.trim() || null,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: stock ? Number(stock) : 0,
        imageUrl: imageUrl || null,
        imageUrls: imageUrls || [],
        tags: tags || [],
        isAvailable: isAvailable !== false,
        categoryId: categoryId || null,
      },
    });

    res.status(201).json({ success: true, product });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Update product availability or other fields
 */
export async function updateProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.params;
    const updateData = req.body;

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
      data: updateData,
    });

    res.json({ success: true, product: updated });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.params;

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

    await prisma.product.delete({
      where: { id: productId },
    });

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateShopStatus(req: Request, res: Response) {
  try {
    const isOpen = Boolean(req.body?.isOpen);
    const vendor = await prisma.vendor.update({
      where: { userId: req.user!.sub },
      data: { isOpen },
    });
    res.json({ success: true, data: { isOpen: vendor.isOpen, storeName: vendor.storeName } });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}
