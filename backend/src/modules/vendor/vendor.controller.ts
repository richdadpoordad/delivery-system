import { Request, Response } from 'express';
import { prisma } from '../../config/database';

/**
 * Get vendor dashboard statistics
 */
export async function getVendorDashboard(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true, storeName: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch all stats in parallel
    const [
      todayOrders,
      pendingOrders,
      preparingOrders,
      completedOrders,
      todayRevenue,
      totalRevenue,
      totalProducts,
      activeProducts,
      totalCustomers,
      reviews,
    ] = await Promise.all([
      // Today's orders
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          placedAt: { gte: today },
        },
      }),
      // Pending orders (need action)
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          status: 'PENDING',
        },
      }),
      // Preparing orders
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          status: { in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'] },
        },
      }),
      // Completed orders (all time)
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          status: 'DELIVERED',
        },
      }),
      // Today's revenue
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          placedAt: { gte: today },
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
      }),
      // Total revenue (all time)
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
      }),
      // Total products
      prisma.product.count({
        where: { vendorId: vendor.id },
      }),
      // Active products
      prisma.product.count({
        where: {
          vendorId: vendor.id,
          isAvailable: true,
        },
      }),
      // Unique customers
      prisma.order.groupBy({
        by: ['customerId'],
        where: {
          vendorId: vendor.id,
        },
      }),
      // Reviews stats
      prisma.review.aggregate({
        where: { vendorId: vendor.id },
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        todayOrders,
        pendingOrders,
        preparingOrders,
        completedOrders,
        todayRevenue: todayRevenue._sum.total || 0,
        totalRevenue: totalRevenue._sum.total || 0,
        totalProducts,
        activeProducts,
        totalCustomers: totalCustomers.length,
        avgRating: reviews._avg.rating || 0,
        reviewCount: reviews._count.rating || 0,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor orders
 */
export async function getVendorOrders(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { limit = '20', status } = req.query;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const where: any = {
      vendorId: vendor.id,
    };

    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                imageUrl: true,
              },
            },
          },
        },
        driver: {
          select: {
            user: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
        address: true,
        payment: true,
      },
      orderBy: {
        placedAt: 'desc',
      },
      take: parseInt(limit as string),
    });

    res.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor products
 */
export async function getVendorProducts(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { search, category, isAvailable } = req.query;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const where: any = {
      vendorId: vendor.id,
    };

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.categoryId = category;
    }

    if (isAvailable !== undefined) {
      where.isAvailable = isAvailable === 'true';
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      products,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Create product
 */
export async function createProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { name, description, price, discountPrice, categoryId, imageUrl, imageUrls, tags, stock } = req.body;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name,
        description,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        categoryId,
        imageUrl,
        imageUrls: imageUrls || [],
        tags: tags || [],
        stock: stock ? parseInt(stock) : 0,
        isAvailable: true,
      },
      include: {
        category: true,
      },
    });

    try {
      const { publishRealtime } = await import('../../lib/realtime');
      publishRealtime({ type: 'product.created', role: 'CUSTOMER', data: { productId: product.id, vendorId: vendor.id, name: product.name } });
      publishRealtime({ type: 'product.created', role: 'ADMIN', data: { productId: product.id, vendorId: vendor.id, name: product.name } });
    } catch {}

    res.json({
      success: true,
      product,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Update product
 */
export async function updateProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.params;
    const updates = req.body;

    // Verify vendor owns this product
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        vendorId: vendor.id,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Update product
    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        ...updates,
        price: updates.price ? parseFloat(updates.price) : undefined,
        discountPrice: updates.discountPrice ? parseFloat(updates.discountPrice) : undefined,
        stock: updates.stock ? parseInt(updates.stock) : undefined,
      },
      include: {
        category: true,
      },
    });

    res.json({
      success: true,
      product: updated,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Delete product
 */
export async function deleteProduct(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.params;

    // Verify vendor owns this product
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        vendorId: vendor.id,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Soft delete - mark as unavailable
    await prisma.product.update({
      where: { id: productId },
      data: {
        isAvailable: false,
      },
    });

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor profile
 */
export async function getVendorProfile(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    res.json({
      success: true,
      vendor,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Update vendor profile
 */
export async function updateVendorProfile(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const body = req.body || {};
    const allowedFields = [
      'storeName',
      'description',
      'logoUrl',
      'coverUrl',
      'phone',
      'email',
      'category',
      'address',
      'city',
      'latitude',
      'longitude',
      'deliveryRadius',
      'minOrderAmount',
      'deliveryFee',
      'avgPrepTime',
      'isOpen',
      'openingHours',
    ] as const;

    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    const vendor = await prisma.vendor.update({
      where: { userId },
      data: updates,
    });

    res.json({
      success: true,
      vendor,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor earnings/finance
 */
export async function getVendorFinance(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true, commissionRate: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const [
      todayEarnings,
      monthEarnings,
      totalEarnings,
      pendingPayouts,
      completedPayouts,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          placedAt: { gte: today },
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
        _count: true,
      }),
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          placedAt: { gte: thisMonth },
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
        _count: true,
      }),
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
        _count: true,
      }),
      prisma.payout.aggregate({
        where: {
          vendorId: vendor.id,
          status: { in: ['REQUESTED', 'PROCESSING'] },
        },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payout.aggregate({
        where: {
          vendorId: vendor.id,
          status: 'COMPLETED',
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    // Calculate commission
    const calculateNet = (gross: number) => {
      const commission = (gross * vendor.commissionRate) / 100;
      return gross - commission;
    };

    res.json({
      success: true,
      finance: {
        today: {
          gross: todayEarnings._sum.total || 0,
          net: calculateNet(todayEarnings._sum.total || 0),
          orders: todayEarnings._count,
        },
        month: {
          gross: monthEarnings._sum.total || 0,
          net: calculateNet(monthEarnings._sum.total || 0),
          orders: monthEarnings._count,
        },
        total: {
          gross: totalEarnings._sum.total || 0,
          net: calculateNet(totalEarnings._sum.total || 0),
          orders: totalEarnings._count,
        },
        payouts: {
          pending: {
            amount: pendingPayouts._sum.amount || 0,
            count: pendingPayouts._count,
          },
          completed: {
            amount: completedPayouts._sum.amount || 0,
            count: completedPayouts._count,
          },
        },
        commissionRate: vendor.commissionRate,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor summary statistics (used by /api/vendor/stats)
 */
export async function getVendorStats(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: {
        id: true,
        storeName: true,
        isOpen: true,
        avgPrepTime: true,
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      preparingOrders,
      completedOrders,
      todayRevenue,
      totalRevenue,
      totalProducts,
      activeProducts,
      totalCustomers,
      reviews,
    ] = await Promise.all([
      prisma.order.count({ where: { vendorId: vendor.id } }),
      prisma.order.count({ where: { vendorId: vendor.id, placedAt: { gte: today } } }),
      prisma.order.count({ where: { vendorId: vendor.id, status: 'PENDING' } }),
      prisma.order.count({
        where: {
          vendorId: vendor.id,
          status: { in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'] },
        },
      }),
      prisma.order.count({ where: { vendorId: vendor.id, status: 'DELIVERED' } }),
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          placedAt: { gte: today },
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
      }),
      prisma.order.aggregate({
        where: {
          vendorId: vendor.id,
          paymentStatus: 'COMPLETED',
        },
        _sum: { total: true },
      }),
      prisma.product.count({ where: { vendorId: vendor.id } }),
      prisma.product.count({ where: { vendorId: vendor.id, isAvailable: true } }),
      prisma.order.groupBy({ by: ['customerId'], where: { vendorId: vendor.id } }),
      prisma.review.aggregate({
        where: { vendorId: vendor.id },
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    const stats = {
      totalOrders,
      todayOrders,
      pendingOrders,
      preparingOrders,
      completedOrders,
      todayRevenue: todayRevenue._sum.total || 0,
      totalRevenue: totalRevenue._sum.total || 0,
      totalProducts,
      activeProducts,
      totalCustomers: totalCustomers.length,
      avgRating: reviews._avg.rating || 0,
      reviewCount: reviews._count.rating || 0,
      isOpen: vendor.isOpen,
      storeName: vendor.storeName,
      avgPrepTime: vendor.avgPrepTime,
    };

    res.json({
      success: true,
      ...stats,
      data: stats,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor repeat customers aggregated from orders
 */
export async function getVendorCustomers(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const orders = await prisma.order.findMany({
      where: { vendorId: vendor.id },
      select: {
        customerId: true,
        total: true,
        placedAt: true,
        customer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { placedAt: 'desc' },
    });

    const map = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        phone: string;
        ordersCount: number;
        totalSpent: number;
        lastOrderAt: string;
      }
    >();

    for (const o of orders) {
      if (!o.customer) continue;
      const existing = map.get(o.customerId);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += o.total || 0;
        if (o.placedAt.toISOString() > existing.lastOrderAt) {
          existing.lastOrderAt = o.placedAt.toISOString();
        }
      } else {
        map.set(o.customerId, {
          id: o.customer.id,
          name: o.customer.fullName || 'Customer',
          email: o.customer.email || '',
          phone: o.customer.phone || '',
          ordersCount: 1,
          totalSpent: o.total || 0,
          lastOrderAt: o.placedAt.toISOString(),
        });
      }
    }

    res.json({
      success: true,
      customers: Array.from(map.values()),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

const formatPayoutStatus = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'Completed';
    case 'PROCESSING':
      return 'Processing';
    case 'FAILED':
      return 'Failed';
    default:
      return 'Pending';
  }
};

/**
 * List vendor payouts
 */
export async function getVendorPayouts(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const records = await prisma.payout.findMany({
      where: { vendorId: vendor.id },
      orderBy: { requestedAt: 'desc' },
      take: 50,
    });

    const payouts = records.map((p) => ({
      id: p.id,
      date: p.requestedAt.toISOString(),
      amount: p.amount,
      method: p.method,
      status: formatPayoutStatus(p.status),
    }));

    res.json({
      success: true,
      payouts,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Request a vendor payout
 */
export async function requestVendorPayout(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const amount = Number(req.body?.amount);
    const requestedMethod = String(req.body?.method || 'TELEBIRR').toUpperCase();
    const validMethods = new Set(['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'CASH_ON_DELIVERY']);
    const method = (validMethods.has(requestedMethod) ? requestedMethod : 'TELEBIRR') as
      | 'TELEBIRR'
      | 'CBE_BIRR'
      | 'CHAPA'
      | 'CASH_ON_DELIVERY';

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid payout amount is required',
      });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    const [revenueAgg, payoutsAgg] = await Promise.all([
      prisma.order.aggregate({
        where: { vendorId: vendor.id, paymentStatus: 'COMPLETED' },
        _sum: { total: true },
      }),
      prisma.payout.aggregate({
        where: {
          vendorId: vendor.id,
          status: { in: ['REQUESTED', 'PROCESSING', 'COMPLETED'] },
        },
        _sum: { amount: true },
      }),
    ]);

    const available = Math.max(0, (revenueAgg._sum.total || 0) - (payoutsAgg._sum.amount || 0));
    if (amount > available) {
      return res.status(400).json({
        success: false,
        error: 'Requested amount exceeds available balance',
      });
    }

    const payout = await prisma.payout.create({
      data: {
        recipientId: userId,
        vendorId: vendor.id,
        amount,
        method,
        status: 'REQUESTED',
      },
    });

    res.status(201).json({
      success: true,
      payout: {
        id: payout.id,
        date: payout.requestedAt.toISOString(),
        amount: payout.amount,
        method: payout.method,
        status: formatPayoutStatus(payout.status),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor store locations / branches
 */
export async function getVendorLocations(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: {
        id: true,
        storeName: true,
        address: true,
        city: true,
        latitude: true,
        longitude: true,
        isOpen: true,
        deliveryRadius: true,
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'Vendor profile not found',
      });
    }

    res.json({
      success: true,
      locations: [
        {
          id: vendor.id,
          name: vendor.storeName,
          address: vendor.address || 'Address not set',
          city: vendor.city || 'Addis Ababa',
          latitude: vendor.latitude,
          longitude: vendor.longitude,
          isPrimary: true,
          isOpen: vendor.isOpen,
          deliveryRadius: vendor.deliveryRadius ?? 5,
        },
      ],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get vendor notifications
 */
export async function getVendorNotifications(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const records = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const notifications = records.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.body,
      type: n.type,
      read: n.isRead,
      createdAt: n.createdAt.toISOString(),
    }));

    res.json({
      success: true,
      notifications,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
