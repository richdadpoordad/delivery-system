import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import bcrypt from 'bcryptjs';
import { OrderStatus } from '@prisma/client';

// ══════════════════════════════════════════════════════════════════════════════
// 1. DASHBOARD OVERVIEW
// ══════════════════════════════════════════════════════════════════════════════

export async function getDashboardOverview() {
  // Get counts and metrics
  const [
    totalUsers,
    totalVendors,
    totalDrivers,
    totalOrders,
    pendingOrders,
    activeOrders,
    completedToday,
    totalRevenue,
    pendingApprovals,
    openTickets,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vendor.count(),
    prisma.user.count({ where: { role: 'DRIVER' } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ 
      where: { 
        status: { 
          in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'] 
        } 
      } 
    }),
    prisma.order.count({ 
      where: { 
        status: 'DELIVERED',
        placedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      } 
    }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { total: true }
    }),
    // For now, return 0 for approvals (would need separate table)
    Promise.resolve(0),
    // For now, return 0 for tickets (would need separate table)
    Promise.resolve(0),
  ]);

  // Get recent orders for activity feed
  const recentOrders = await prisma.order.findMany({
    take: 10,
    orderBy: { placedAt: 'desc' },
    include: {
      customer: { select: { name: true, email: true } },
      vendor: { select: { storeName: true } },
    },
  });

  // Calculate status distribution
  const statusDistribution = await prisma.order.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  return {
    kpis: {
      totalRevenue: totalRevenue._sum?.total || 0,
      totalUsers,
      totalVendors,
      totalDrivers,
      totalOrders,
      pendingOrders,
      activeOrders,
      completedToday,
      pendingApprovals,
      openTickets,
    },
    statusDistribution: statusDistribution.map(s => ({
      status: s.status,
      count: s._count.status,
    })),
    recentActivity: recentOrders.map(order => ({
      id: order.id,
      type: 'ORDER',
      message: `Order #${order.id.slice(0, 8)} placed by ${order.customer?.name || 'Customer'}`,
      timestamp: order.placedAt,
      status: order.status,
    })),
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// 2. ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function listOrders(filters: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { status, search, page = 1, limit = 50 } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status && status !== 'ALL') {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { id: { contains: search, mode: 'insensitive' } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { vendor: { storeName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { placedAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        vendor: { select: { id: true, storeName: true, phone: true } },
        items: {
          include: {
            product: { select: { name: true, price: true } },
          },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getOrderDetails(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      customer: true,
      vendor: true,
      items: {
        include: {
          product: true,
        },
      },
      payment: true,
      driver: {
        include: {
          user: { select: { name: true, phone: true, email: true } },
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  return order;
}

export async function updateOrderStatus(orderId: string, status: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: status as any },
    include: {
      customer: true,
      vendor: true,
    },
  });

  return order;
}

export async function assignDriver(orderId: string, driverId: string) {
  // Check if order exists
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  // Check if driver exists
  const driver = await prisma.driver.findFirst({
    where: { OR: [{ id: driverId }, { userId: driverId }] },
    include: { user: true },
  });
  if (!driver) {
    throw new AppError(404, 'Driver not found');
  }

  // Assign driver and update order status
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      driverId: driver.id,
      status: 'OUT_FOR_DELIVERY',
    },
    include: {
      driver: {
        include: {
          user: true,
        },
      },
    },
  });

  return updatedOrder;
}

export async function cancelOrder(orderId: string, reason: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { 
      status: 'CANCELLED',
      note: reason,
      cancellationReason: reason,
    },
    include: {
      customer: true,
      vendor: true,
    },
  });

  return order;
}

export async function refundOrder(orderId: string, amount: number, reason: string) {
  const order = await prisma.order.findUnique({ 
    where: { id: orderId },
    include: { payment: true },
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  // Update payment status
  if (order.payment) {
    await prisma.payment.update({
      where: { id: order.payment.id },
      data: { 
        status: 'REFUNDED',
        failureReason: reason,
      },
    });
  }

  // Update order
  await prisma.order.update({
    where: { id: orderId },
    data: { status: 'REFUNDED' },
  });

  return { success: true, refundAmount: amount };
}

// ══════════════════════════════════════════════════════════════════════════════
// 3. USERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function getUserDetails(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      vendor: true,
      orders: {
        take: 10,
        orderBy: { placedAt: 'desc' },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  // Calculate user statistics
  const orderStats = await prisma.order.aggregate({
    where: { customerId: user.id },
    _count: { id: true },
    _sum: { total: true },
  });

  return {
    ...user,
    statistics: {
      totalOrders: orderStats._count?.id || 0,
      totalSpent: orderStats._sum?.total || 0,
    },
  };
}

export async function createStaff(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
}) {
  // Check if email exists
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new AppError(409, 'Email already registered');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: data.role.toUpperCase() as any,
      isActive: true,
      isEmailVerified: true,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

export async function deleteUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  // Check if user has active orders
  const activeOrders = await prisma.order.count({
    where: {
      customerId: userId,
      status: { in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'] },
    },
  });

  if (activeOrders > 0) {
    throw new AppError(400, 'Cannot delete user with active orders');
  }

  // Soft delete by marking as inactive
  await prisma.user.update({
    where: { id: userId },
    data: { isActive: false },
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// 4. APPROVALS SYSTEM (Real DB: Pending Vendors & Unverified Drivers)
// ══════════════════════════════════════════════════════════════════════════════

export async function listApprovals(filters: { type?: string; status?: string }) {
  const [vendors, drivers] = await Promise.all([
    filters.type === 'DRIVER'
      ? Promise.resolve([])
      : prisma.vendor.findMany({
          where: { isVerified: filters.status === 'APPROVED' },
          include: { user: { select: { id: true, name: true, fullName: true, email: true, phone: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        }),
    filters.type === 'VENDOR'
      ? Promise.resolve([])
      : prisma.driver.findMany({
          where: { isVerified: filters.status === 'APPROVED' },
          include: { user: { select: { id: true, name: true, fullName: true, email: true, phone: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        }),
  ]);

  const approvals = [
    ...vendors.map((v) => ({ id: v.id, type: 'VENDOR', status: v.isVerified ? 'APPROVED' : 'PENDING', name: v.storeName, user: v.user, createdAt: v.createdAt })),
    ...drivers.map((d) => ({ id: d.id, type: 'DRIVER', status: d.isVerified ? 'APPROVED' : 'PENDING', name: d.user?.fullName || d.user?.name || 'Driver', user: d.user, createdAt: d.createdAt })),
  ];

  return { approvals };
}

export async function approveApplication(approvalId: string, adminId: string) {
  const vendor = await prisma.vendor.findUnique({ where: { id: approvalId } });
  if (vendor) {
    await prisma.vendor.update({ where: { id: approvalId }, data: { isVerified: true, isOpen: true } });
    await prisma.auditLog.create({
      data: { actorId: adminId, action: 'APPROVE_VENDOR', resource: `VENDOR:${approvalId}` },
    });
    return { success: true, message: 'Vendor approved' };
  }
  const driver = await prisma.driver.findUnique({ where: { id: approvalId } });
  if (driver) {
    await prisma.driver.update({ where: { id: approvalId }, data: { isVerified: true, isApproved: true } });
    await prisma.auditLog.create({
      data: { actorId: adminId, action: 'APPROVE_DRIVER', resource: `DRIVER:${approvalId}` },
    });
    return { success: true, message: 'Driver approved' };
  }
  throw new AppError(404, 'Application not found');
}

export async function rejectApplication(approvalId: string, reason: string, adminId: string) {
  const vendor = await prisma.vendor.findUnique({ where: { id: approvalId } });
  if (vendor) {
    await prisma.vendor.update({ where: { id: approvalId }, data: { isVerified: false, isOpen: false } });
    await prisma.auditLog.create({
      data: { actorId: adminId, action: 'REJECT_VENDOR', resource: `VENDOR:${approvalId}`, payload: { reason } },
    });
    return { success: true, message: 'Vendor rejected', reason };
  }
  const driver = await prisma.driver.findUnique({ where: { id: approvalId } });
  if (driver) {
    await prisma.driver.update({ where: { id: approvalId }, data: { isVerified: false, isApproved: false } });
    await prisma.auditLog.create({
      data: { actorId: adminId, action: 'REJECT_DRIVER', resource: `DRIVER:${approvalId}`, payload: { reason } },
    });
    return { success: true, message: 'Driver rejected', reason };
  }
  throw new AppError(404, 'Application not found');
}

// ══════════════════════════════════════════════════════════════════════════════
// 5. VENDORS & SHOPS
// ══════════════════════════════════════════════════════════════════════════════

export async function listVendors(filters: {
  status?: string;
  category?: string;
  search?: string;
}) {
  const { status, category, search } = filters;

  const where: any = {};
  if (status && status !== 'ALL') {
    where.status = status;
  }
  if (category) {
    where.category = category;
  }
  if (search) {
    where.OR = [
      { storeName: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];
  }

  const vendors = await prisma.vendor.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      products: { select: { id: true } },
      orders: { select: { id: true } },
    },
  });

  return vendors.map(vendor => ({
    ...vendor,
    productCount: vendor.products.length,
    orderCount: vendor.orders.length,
  }));
}

export async function getVendorDetails(vendorId: string) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    include: {
      user: true,
      products: true,
      orders: {
        take: 20,
        orderBy: { placedAt: 'desc' },
      },
    },
  });

  if (!vendor) {
    throw new AppError(404, 'Vendor not found');
  }

  return vendor;
}

export async function updateVendorStatus(vendorId: string, status: string) {
  const isApproved = status.toUpperCase() === 'ACTIVE' || status.toUpperCase() === 'APPROVED';
  const vendor = await prisma.vendor.update({
    where: { id: vendorId },
    data: { isOpen: isApproved, isVerified: isApproved },
  });

  return vendor;
}

export async function updateVendorCommission(vendorId: string, _commissionRate: number) {
  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) throw new AppError(404, 'Vendor not found');
  return vendor;
}

export async function toggleVendorFeatured(vendorId: string, isFeatured: boolean) {
  const vendor = await prisma.vendor.update({
    where: { id: vendorId },
    data: { isFeatured },
  });

  return vendor;
}

// Continue in next part...

// ══════════════════════════════════════════════════════════════════════════════
// 6. CATALOG MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function listProducts(filters: {
  moderation?: string;
  flagged?: boolean;
  vendorId?: string;
}) {
  const { moderation, flagged, vendorId } = filters;

  const where: any = {};
  if (vendorId) {
    where.vendorId = vendorId;
  }
  if (flagged) {
    where.isFlagged = true;
  }
  if (moderation === 'pending') {
    where.isModerated = false;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      vendor: { select: { storeName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return products;
}

export async function approveProduct(productId: string) {
  const product = await prisma.product.update({
    where: { id: productId },
    data: {
      isAvailable: true,
    },
  });

  return product;
}

export async function flagProduct(productId: string, _reason: string) {
  const product = await prisma.product.update({
    where: { id: productId },
    data: {
      isAvailable: false,
    },
  });

  return product;
}

export async function deleteProduct(productId: string) {
  await prisma.product.delete({
    where: { id: productId },
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// 7. DRIVERS & FLEET
// ══════════════════════════════════════════════════════════════════════════════

export async function listDrivers(filters: { status?: string; zone?: string }) {
  const { status, zone } = filters;

  const where: any = { role: 'DRIVER' };
  
  const drivers = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
    },
  });

  // Get active order info for each driver
  const driversWithDispatch = await Promise.all(
    drivers.map(async (driver) => {
      const driverProfile = await prisma.driver.findUnique({ where: { userId: driver.id } });
      const activeOrder = driverProfile
        ? await prisma.order.findFirst({
            where: {
              driverId: driverProfile.id,
              status: { in: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'] },
            },
            select: { id: true },
          })
        : null;

      const completedOrders = driverProfile
        ? await prisma.order.count({
            where: { driverId: driverProfile.id, status: 'DELIVERED' },
          })
        : 0;

      return {
        ...driver,
        status: activeOrder ? 'ON_DELIVERY' : (driver.isActive ? 'ONLINE' : 'OFFLINE'),
        activeOrder: activeOrder?.id,
        completedOrders,
      };
    })
  );

  return driversWithDispatch;
}

export async function getDriverDetails(driverId: string) {
  const driver = await prisma.user.findFirst({
    where: { id: driverId, role: 'DRIVER' },
    include: { driver: true },
  });

  if (!driver) {
    throw new AppError(404, 'Driver not found');
  }

  const dispatches = driver.driver
    ? await prisma.order.findMany({
        where: { driverId: driver.driver.id },
        orderBy: { placedAt: 'desc' },
        take: 20,
      })
    : [];

  const deliveredCount = driver.driver
    ? await prisma.order.count({
        where: { driverId: driver.driver.id, status: 'DELIVERED' },
      })
    : 0;

  return {
    ...driver,
    dispatches,
    statistics: {
      totalDeliveries: deliveredCount,
    },
  };
}

export async function updateDriverStatus(driverId: string, status: string) {
  const isActive = status === 'ACTIVE';
  
  const driver = await prisma.user.update({
    where: { id: driverId },
    data: { isActive },
  });

  return driver;
}

export async function getDeliveryPricing() {
  const row = await prisma.appConfig.findUnique({ where: { key: 'delivery_pricing' } });
  if (row?.value) {
    try {
      return JSON.parse(row.value);
    } catch {}
  }
  return {
    baseFeeEtb: 75,
    perKmFeeEtb: 25,
    surgeMultiplier: 1.0,
    freeDeliveryThresholdEtb: 1500,
  };
}

export async function updateDeliveryPricing(data: any) {
  await prisma.appConfig.upsert({
    where: { key: 'delivery_pricing' },
    update: { value: JSON.stringify(data), description: 'Delivery pricing rules' },
    create: { key: 'delivery_pricing', value: JSON.stringify(data), description: 'Delivery pricing rules' },
  });
  return data;
}

// ══════════════════════════════════════════════════════════════════════════════
// 8. FINANCE & PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

export async function listTransactions(filters: {
  status?: string;
  gateway?: string;
  startDate?: string;
  endDate?: string;
}) {
  const { status, gateway, startDate, endDate } = filters;

  const where: any = {};
  if (status && status !== 'ALL') {
    where.status = status;
  }
  if (gateway) {
    where.gateway = gateway;
  }
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  const transactions = await prisma.payment.findMany({
    where,
    include: {
      order: {
        select: {
          id: true,
          total: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const summary = await prisma.payment.aggregate({
    where,
    _sum: { amount: true },
    _count: { id: true },
  });

  return {
    transactions,
    summary: {
      total: summary._sum.amount || 0,
      count: summary._count.id,
    },
  };
}

export async function listPayouts(filters: { status?: string; type?: string }) {
  const payouts = await prisma.payout.findMany({
    where: {
      ...(filters.status && filters.status !== 'ALL' ? { status: filters.status as any } : {}),
    },
    orderBy: { requestedAt: 'desc' },
    take: 100,
    include: {
      recipient: { select: { id: true, name: true, fullName: true } },
      vendor: { select: { id: true, storeName: true } },
      driver: { select: { id: true } },
    },
  });
  return { payouts };
}

export async function processPayout(payoutId: string, adminId: string) {
  const updated = await prisma.payout.update({
    where: { id: payoutId },
    data: { status: 'COMPLETED', processedAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorId: adminId, action: 'PROCESS_PAYOUT', resource: `PAYOUT:${payoutId}` },
  });
  return { success: true, payout: updated };
}

export async function bulkProcessPayouts(payoutIds: string[], adminId: string) {
  const result = await prisma.payout.updateMany({
    where: { id: { in: payoutIds } },
    data: { status: 'COMPLETED', processedAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorId: adminId, action: 'BULK_PROCESS_PAYOUTS', resource: `PAYOUT:${payoutIds.join(',')}` },
  });
  return { success: true, processed: result.count };
}

// ══════════════════════════════════════════════════════════════════════════════
// 9. PROMOTIONS
// ══════════════════════════════════════════════════════════════════════════════

export async function listPromotions(filters: { active?: boolean }) {
  return prisma.promoCode.findMany({
    where: filters.active !== undefined ? { isActive: filters.active } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function createPromotion(data: any) {
  const startsAt = data.startsAt ? new Date(data.startsAt) : new Date();
  const expiresAt = data.expiresAt
    ? new Date(data.expiresAt)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const promo = await prisma.promoCode.create({
    data: {
      code: String(data.code || '').toUpperCase(),
      description: data.description || null,
      type: (data.type || data.discountType || 'PERCENT') as any,
      value: Number(data.value ?? data.discountValue ?? 10),
      minOrderAmount: data.minOrderAmount ? Number(data.minOrderAmount) : 0,
      maxUses: data.maxUses ? Number(data.maxUses) : undefined,
      startsAt,
      expiresAt,
      createdById: String(data.createdById || 'admin'),
      isActive: data.isActive !== false,
    },
  });
  return { success: true, promo };
}

export async function updatePromotion(promoId: string, data: any) {
  const promo = await prisma.promoCode.update({
    where: { id: promoId },
    data,
  });
  return { success: true, promo };
}

export async function deletePromotion(promoId: string) {
  await prisma.promoCode.delete({ where: { id: promoId } });
}

// ══════════════════════════════════════════════════════════════════════════════
// 10. SUPPORT TICKETS
// ══════════════════════════════════════════════════════════════════════════════

export async function listTickets(filters: { status?: string; priority?: string }) {
  return prisma.supportTicket.findMany({
    where: {
      ...(filters.status && filters.status !== 'ALL' ? { status: filters.status as any } : {}),
      ...(filters.priority && filters.priority !== 'ALL' ? { priority: filters.priority as any } : {}),
    },
    include: {
      user: { select: { id: true, name: true, fullName: true, email: true } },
      messages: { orderBy: { createdAt: 'asc' }, take: 5 },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function getTicketDetails(ticketId: string) {
  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
    include: {
      user: { select: { id: true, name: true, fullName: true, email: true } },
      messages: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!ticket) throw new AppError(404, 'Ticket not found');
  return ticket;
}

export async function replyToTicket(ticketId: string, message: string, adminId: string) {
  const reply = await prisma.ticketMessage.create({
    data: { ticketId, senderId: adminId, body: message },
  });
  return { success: true, reply };
}

export async function updateTicketStatus(ticketId: string, status: string) {
  const updated = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: status as any },
  });
  return { success: true, status: updated.status };
}

export async function updateTicketPriority(ticketId: string, priority: string) {
  const updated = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { priority: priority as any },
  });
  return { success: true, priority: updated.priority };
}

// ══════════════════════════════════════════════════════════════════════════════
// 11. BROADCASTS
// ══════════════════════════════════════════════════════════════════════════════

export async function sendBroadcast(data: any, adminId: string) {
  const broadcast = await prisma.broadcast.create({
    data: {
      senderId: adminId,
      target: (data.target || 'ALL') as any,
      title: String(data.title || 'Announcement'),
      body: String(data.body || data.message || ''),
    },
  });
  return { success: true, broadcast };
}

export async function getBroadcastHistory() {
  return prisma.broadcast.findMany({ orderBy: { sentAt: 'desc' }, take: 50 });
}

// ══════════════════════════════════════════════════════════════════════════════
// 12. ANALYTICS
// ══════════════════════════════════════════════════════════════════════════════

export async function getRevenueAnalytics(filters: {
  startDate?: string;
  endDate?: string;
  groupBy?: string;
}) {
  const { startDate, endDate } = filters;

  const where: any = { status: { not: 'CANCELLED' } };
  if (startDate || endDate) {
    where.placedAt = {};
    if (startDate) where.placedAt.gte = new Date(startDate);
    if (endDate) where.placedAt.lte = new Date(endDate);
  }

  const revenue = await prisma.order.aggregate({
    where,
    _sum: { total: true },
    _count: { id: true },
  });

  const byVendor = await prisma.order.groupBy({
    by: ['vendorId'],
    where,
    _sum: { total: true },
    _count: { id: true },
    orderBy: { _sum: { total: 'desc' } },
    take: 10,
  });

  return {
    totalRevenue: revenue._sum?.total || 0,
    totalOrders: revenue._count?.id || 0,
    topVendors: byVendor,
  };
}

export async function getOrderAnalytics(filters: {
  startDate?: string;
  endDate?: string;
}) {
  const { startDate, endDate } = filters;

  const where: any = {};
  if (startDate || endDate) {
    where.placedAt = {};
    if (startDate) where.placedAt.gte = new Date(startDate);
    if (endDate) where.placedAt.lte = new Date(endDate);
  }

  const statusDistribution = await prisma.order.groupBy({
    by: ['status'],
    where,
    _count: { status: true },
  });

  const hourlyDistribution = await prisma.order.findMany({
    where,
    select: { placedAt: true },
  });

  return {
    statusDistribution,
    hourlyDistribution: hourlyDistribution.reduce((acc: any, order) => {
      const hour = order.placedAt.getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {}),
  };
}

export async function getUserAnalytics(filters: {
  startDate?: string;
  endDate?: string;
}) {
  const { startDate, endDate } = filters;

  const where: any = {};
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  const totalUsers = await prisma.user.count({ where });
  
  const byRole = await prisma.user.groupBy({
    by: ['role'],
    where,
    _count: { role: true },
  });

  return {
    totalUsers,
    byRole,
  };
}

export async function getPerformanceMetrics() {
  // Calculate average delivery time
  const deliveredOrders = await prisma.order.findMany({
    where: { status: 'DELIVERED' },
    select: { placedAt: true, updatedAt: true },
    take: 100,
  });

  const avgDeliveryTime = deliveredOrders.length > 0
    ? deliveredOrders.reduce((acc, order) => {
        const diff = order.updatedAt.getTime() - order.placedAt.getTime();
        return acc + diff;
      }, 0) / deliveredOrders.length / (1000 * 60) // Convert to minutes
    : 0;

  return {
    averageDeliveryTime: Math.round(avgDeliveryTime),
    ordersLast24h: await prisma.order.count({
      where: {
        placedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    }),
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// 13. REVIEWS
// ══════════════════════════════════════════════════════════════════════════════

export async function listReviews(filters: { status?: string; targetType?: string }) {
  return prisma.review.findMany({
    where: filters.status === 'HIDDEN' ? { isPublished: false } : undefined,
    include: {
      customer: { select: { id: true, name: true, fullName: true } },
      vendor: { select: { id: true, storeName: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function flagReview(reviewId: string, _reason: string) {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { isPublished: false },
  });
  return { success: true, review };
}

export async function hideReview(reviewId: string) {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { isPublished: false },
  });
  return { success: true, review };
}

export async function deleteReview(reviewId: string) {
  await prisma.review.delete({ where: { id: reviewId } });
}

// ══════════════════════════════════════════════════════════════════════════════
// 15. SETTINGS
// ══════════════════════════════════════════════════════════════════════════════

export async function getSettings() {
  const row = await prisma.appConfig.findUnique({ where: { key: 'platform_settings' } });
  if (row?.value) {
    try {
      return JSON.parse(row.value);
    } catch {}
  }
  return {
    platformName: 'Smart Delivery System',
    currency: 'ETB',
    language: 'English',
    commissionPct: 15,
    taxPct: 15,
    autoCancelMinutes: 15,
    driverSearchRadiusKm: 5.0,
    supportPhone: '+251 953 134 296',
    supportEmail: 'support@smartdelivery.et',
  };
}

export async function updateSettings(data: any) {
  await prisma.appConfig.upsert({
    where: { key: 'platform_settings' },
    update: { value: JSON.stringify(data), description: 'Platform settings' },
    create: { key: 'platform_settings', value: JSON.stringify(data), description: 'Platform settings' },
  });
  return data;
}

export async function getIntegrationStatus() {
  // Check actual integration status
  return {
    telebirrStatus: process.env.TELEBIRR_APP_ID ? 'CONNECTED' : 'NOT_CONFIGURED',
    chapaStatus: process.env.CHAPA_SECRET_KEY ? 'CONNECTED' : 'NOT_CONFIGURED',
    cbeStatus: process.env.CBE_API_KEY ? 'CONNECTED' : 'NOT_CONFIGURED',
    brevoEmailStatus: process.env.EMAIL_HOST ? 'CONNECTED' : 'NOT_CONFIGURED',
    databaseStatus: 'CONNECTED',
    redisStatus: process.env.REDIS_URL ? 'CONNECTED' : 'NOT_CONFIGURED',
  };
}


// Get all orders with full details for admin
export async function getAllOrders(page: number = 1, limit: number = 50, status?: string) {
  const skip = (page - 1) * limit;
  
  const where: any = {};
  if (status && status !== 'all') {
    where.status = status;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: {
          select: { id: true, name: true, fullName: true, phone: true, email: true }
        },
        vendor: {
          select: { id: true, userId: true, storeName: true, phone: true }
        },
        driver: {
          select: { 
            id: true, 
            userId: true,
            vehicleType: true,
            isOnline: true,
            latitude: true,
            longitude: true
          }
        },
        address: true,
        items: {
          include: {
            product: {
              select: { name: true, imageUrl: true }
            }
          }
        },
      },
      orderBy: { placedAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

// Get available drivers for assignment
export async function getAvailableDrivers() {
  return prisma.driver.findMany({
    where: {
      isOnline: true,
      isVerified: true,
    },
    include: {
      user: {
        select: { name: true, fullName: true, phone: true }
      },
    },
    orderBy: { totalDeliveries: 'asc' }, // Prioritize drivers with fewer deliveries
  });
}

// Assign driver to order (admin override)
export async function assignDriverToOrder(orderId: string, driverId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { driver: true }
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: { user: true }
  });

  if (!driver) {
    throw new AppError(404, 'Driver not found');
  }

  if (!driver.isOnline) {
    throw new AppError(400, 'Driver is currently offline');
  }

  // Check if driver already has too many active deliveries
  const activeDeliveries = await prisma.order.count({
    where: {
      driverId,
      status: { in: ['OUT_FOR_DELIVERY', 'READY_FOR_PICKUP'] }
    }
  });

  if (activeDeliveries >= 3) {
    throw new AppError(400, 'Driver already has maximum active deliveries');
  }

  // Update order and create history
  const [updatedOrder] = await Promise.all([
    prisma.order.update({
      where: { id: orderId },
      data: {
        driverId,
        status: order.status === 'PENDING' ? 'CONFIRMED' : order.status,
        updatedAt: new Date(),
      },
      include: {
        customer: { select: { name: true, fullName: true, phone: true } },
        vendor: { select: { storeName: true } },
        driver: { select: { user: { select: { name: true, fullName: true, phone: true } } } },
      },
    }),
    prisma.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status,
        toStatus: order.status === 'PENDING' ? 'CONFIRMED' : order.status,
        reason: `Driver ${driver.user.name || driver.user.fullName} assigned by admin`,
      },
    }),
  ]);

  return updatedOrder;
}

// Unassign driver from order
export async function unassignDriverFromOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (!order.driverId) {
    throw new AppError(400, 'Order has no driver assigned');
  }

  if (order.status === 'DELIVERED') {
    throw new AppError(400, 'Cannot unassign driver from delivered order');
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      driverId: null,
      status: 'READY_FOR_PICKUP',
    },
    include: {
      customer: { select: { name: true, fullName: true, phone: true } },
      vendor: { select: { storeName: true } },
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId,
      fromStatus: order.status,
      toStatus: 'READY_FOR_PICKUP',
      reason: 'Driver unassigned by admin',
    },
  });

  return updatedOrder;
}

// Force update order status (admin override)
export async function forceUpdateOrderStatus(orderId: string, newStatus: OrderStatus, reason?: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: newStatus,
      updatedAt: new Date(),
      deliveredAt: newStatus === OrderStatus.DELIVERED ? new Date() : order.deliveredAt,
      cancelledAt: newStatus === OrderStatus.CANCELLED ? new Date() : order.cancelledAt,
    },
    include: {
      customer: { select: { name: true, fullName: true, phone: true } },
      vendor: { select: { storeName: true } },
      driver: { 
        select: { 
          user: { select: { name: true, fullName: true } }
        } 
      },
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId,
      fromStatus: order.status,
      toStatus: newStatus,
      reason: reason || 'Status updated by admin',
    },
  });

  return updatedOrder;
}

// Get delivery tracking for an order
export async function getOrderTracking(orderId: string) {
  const tracking = await prisma.deliveryTracking.findMany({
    where: { orderId },
    include: {
      driver: {
        include: {
          user: {
            select: { name: true, fullName: true, phone: true }
          }
        }
      }
    },
    orderBy: { recordedAt: 'desc' },
    take: 100, // Last 100 tracking points
  });

  return tracking;
}
