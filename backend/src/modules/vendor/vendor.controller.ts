import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

async function ensureVendor(userId: string) {
  const existing = await prisma.vendor.findUnique({ where: { userId } });
  if (existing) return existing;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, fullName: true, phone: true, email: true },
  });
  return prisma.vendor.create({
    data: {
      userId,
      storeName: user?.fullName || user?.name || 'My Store',
      phone: user?.phone || null,
      email: user?.email || null,
    },
  });
}

/**
 * Get vendor dashboard statistics
 */
export async function getVendorStats(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    // Get or auto-provision vendor profile
    const vendor = await ensureVendor(userId);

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

    const vendor = await ensureVendor(userId);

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

    const vendor = await ensureVendor(userId);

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

    const vendor = await ensureVendor(userId);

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

    const vendor = await ensureVendor(userId);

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

/**
 * Customers who have ordered from this vendor, with order stats.
 */
export async function getVendorCustomers(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);

    const orders = await prisma.order.findMany({
      where: { vendorId: vendor.id },
      include: {
        customer: {
          select: { id: true, name: true, fullName: true, email: true, phone: true, createdAt: true },
        },
      },
      orderBy: { placedAt: 'desc' },
    });

    const customers = new Map<string, any>();
    for (const order of orders) {
      const c: any = order.customer;
      if (!c) continue;
      const current = customers.get(c.id) || {
        id: c.id,
        name: c.fullName || c.name || c.email || 'Customer',
        email: c.email || '',
        phone: c.phone || '',
        joinedAt: c.createdAt,
        ordersCount: 0,
        totalSpent: 0,
        lastOrderAt: order.placedAt,
      };
      current.ordersCount += 1;
      current.totalSpent += order.total || 0;
      if (new Date(order.placedAt) > new Date(current.lastOrderAt)) {
        current.lastOrderAt = order.placedAt;
      }
      customers.set(c.id, current);
    }

    res.json({
      customers: Array.from(customers.values()).sort(
        (a, b) => new Date(b.lastOrderAt).getTime() - new Date(a.lastOrderAt).getTime(),
      ),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * In-app notifications for the logged-in vendor account.
 */
export async function getVendorNotifications(req: Request, res: Response) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.body,
        type: n.type,
        read: n.isRead,
        createdAt: n.createdAt,
      })),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Store locations (primary branch is the vendor profile itself).
 */
export async function getVendorLocations(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);
    res.json({
      locations: [
        {
          id: vendor.id,
          name: vendor.storeName,
          address: vendor.address || '',
          city: vendor.city,
          latitude: vendor.latitude,
          longitude: vendor.longitude,
          isPrimary: true,
          isOpen: vendor.isOpen,
          deliveryRadius: vendor.deliveryRadius,
        },
      ],
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Vendor profile read/update used by Settings.
 */
export async function getVendorPayouts(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);
    const payouts = await prisma.payout.findMany({
      where: { vendorId: vendor.id },
      orderBy: { requestedAt: 'desc' },
    });
    res.json({
      payouts: payouts.map((p) => ({
        id: p.id,
        date: p.requestedAt,
        amount: p.amount,
        method: p.method.replace(/_/g, ' '),
        status: p.status.charAt(0) + p.status.slice(1).toLowerCase(),
      })),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function requestVendorPayout(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);
    const amount = Number(req.body?.amount);
    if (!amount || amount <= 0) throw new AppError(400, 'A valid amount is required');
    const payout = await prisma.payout.create({
      data: {
        recipientId: req.user!.sub,
        vendorId: vendor.id,
        amount,
        currency: 'ETB',
        method: req.body?.method || 'TELEBIRR',
        bankAccount: req.body?.bankAccount || null,
        status: 'REQUESTED',
      },
    });
    res.status(201).json({ success: true, payout });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function getVendorProfile(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);
    res.json({ success: true, vendor });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

export async function updateVendorProfile(req: Request, res: Response) {
  try {
    const allowed = [
      'storeName',
      'description',
      'phone',
      'email',
      'address',
      'city',
      'deliveryFee',
      'avgPrepTime',
      'openingHours',
      'isOpen',
    ];
    const data: any = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) data[key] = req.body[key];
    }
    const vendor = await prisma.vendor.update({
      where: { userId: req.user!.sub },
      data,
    });
    res.json({ success: true, vendor });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

/**
 * Vendor order queue/history (own orders only).
 */
export async function getVendorOrders(req: Request, res: Response) {
  try {
    const vendor = await ensureVendor(req.user!.sub);
    const status = req.query.status ? String(req.query.status).toUpperCase() : undefined;
    const orders = await prisma.order.findMany({
      where: { vendorId: vendor.id, ...(status ? { status: status as any } : {}) },
      include: {
        items: true,
        customer: { select: { id: true, fullName: true, name: true, phone: true } },
        driver: { select: { id: true, user: { select: { fullName: true, name: true, phone: true } } } },
        payment: true,
      },
      orderBy: { placedAt: 'desc' },
      take: 100,
    });
    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

async function vendorSetOrderStatus(req: Request, res: Response, status: string) {
  const vendor = await ensureVendor(req.user!.sub);
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, select: { id: true, vendorId: true } });
  if (!order || order.vendorId !== vendor.id) {
    return res.status(404).json({ error: 'Order not found' });
  }
  // Delegate to order service via internal API logic by calling the status endpoint contract.
  const { updateOrderStatus } = await import('../order/order.service');
  const updated = await updateOrderStatus(
    req.params.id,
    status as any,
    req.user!.sub,
    req.user!.role,
    req.body?.reason,
  );
  return res.json({ success: true, data: updated });
}

export async function acceptVendorOrder(req: Request, res: Response) {
  try { return await vendorSetOrderStatus(req, res, 'CONFIRMED'); }
  catch (error: any) { res.status(error.statusCode || 500).json({ error: error.message }); }
}
export async function rejectVendorOrder(req: Request, res: Response) {
  try { return await vendorSetOrderStatus(req, res, 'CANCELLED'); }
  catch (error: any) { res.status(error.statusCode || 500).json({ error: error.message }); }
}
export async function prepareVendorOrder(req: Request, res: Response) {
  try { return await vendorSetOrderStatus(req, res, 'PREPARING'); }
  catch (error: any) { res.status(error.statusCode || 500).json({ error: error.message }); }
}
export async function readyVendorOrder(req: Request, res: Response) {
  try { return await vendorSetOrderStatus(req, res, 'READY_FOR_PICKUP'); }
  catch (error: any) { res.status(error.statusCode || 500).json({ error: error.message }); }
}
