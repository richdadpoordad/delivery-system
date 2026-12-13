import { Request, Response, NextFunction } from 'express';
import * as AdminService from './admin.service';
import { AppError } from '../../middlewares/errorHandler';

// ══════════════════════════════════════════════════════════════════════════════
// 1. DASHBOARD OVERVIEW
// ══════════════════════════════════════════════════════════════════════════════

export async function getDashboardOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const overview = await AdminService.getDashboardOverview();
    res.status(200).json({ success: true, data: overview });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 2. ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, search, page, limit } = req.query;
    const orders = await AdminService.listOrders({
      status: status as string,
      search: search as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 50,
    });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const order = await AdminService.getOrderDetails(id);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await AdminService.updateOrderStatus(id, status);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function assignDriver(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { driverId } = req.body;
    const order = await AdminService.assignDriver(id, driverId);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const order = await AdminService.cancelOrder(id, reason);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function refundOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { amount, reason } = req.body;
    const refund = await AdminService.refundOrder(id, amount, reason);
    res.status(200).json({ success: true, data: refund });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 3. USERS MANAGEMENT (Enhancement of existing endpoints)
// ══════════════════════════════════════════════════════════════════════════════

export async function getUserDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const user = await AdminService.getUserDetails(id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function createStaff(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await AdminService.createStaff(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await AdminService.deleteUser(id);
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 4. APPROVALS SYSTEM
// ══════════════════════════════════════════════════════════════════════════════

export async function listApprovals(req: Request, res: Response, next: NextFunction) {
  try {
    const { type, status } = req.query;
    const approvals = await AdminService.listApprovals({
      type: type as string,
      status: status as string,
    });
    res.status(200).json({ success: true, data: approvals });
  } catch (error) {
    next(error);
  }
}

export async function approveApplication(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const adminId = req.user!.sub;
    const approval = await AdminService.approveApplication(id, adminId);
    res.status(200).json({ success: true, data: approval });
  } catch (error) {
    next(error);
  }
}

export async function rejectApplication(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.user!.sub;
    const approval = await AdminService.rejectApplication(id, reason, adminId);
    res.status(200).json({ success: true, data: approval });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 5. VENDORS & SHOPS
// ══════════════════════════════════════════════════════════════════════════════

export async function listVendors(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, category, search } = req.query;
    const vendors = await AdminService.listVendors({
      status: status as string,
      category: category as string,
      search: search as string,
    });
    res.status(200).json({ success: true, data: vendors });
  } catch (error) {
    next(error);
  }
}

export async function getVendorDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const vendor = await AdminService.getVendorDetails(id);
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
}

export async function updateVendorStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const vendor = await AdminService.updateVendorStatus(id, status);
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
}

export async function updateVendorCommission(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { commissionRate } = req.body;
    const vendor = await AdminService.updateVendorCommission(id, commissionRate);
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
}

export async function toggleVendorFeatured(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;
    const vendor = await AdminService.toggleVendorFeatured(id, isFeatured);
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 6. CATALOG MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const { moderation, flagged, vendor } = req.query;
    const products = await AdminService.listProducts({
      moderation: moderation as string,
      flagged: flagged === 'true',
      vendorId: vendor as string,
    });
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function approveProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const product = await AdminService.approveProduct(id);
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function flagProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const product = await AdminService.flagProduct(id, reason);
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await AdminService.deleteProduct(id);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 7. DRIVERS & FLEET
// ══════════════════════════════════════════════════════════════════════════════

export async function listDrivers(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, zone } = req.query;
    const drivers = await AdminService.listDrivers({
      status: status as string,
      zone: zone as string,
    });
    res.status(200).json({ success: true, data: drivers });
  } catch (error) {
    next(error);
  }
}

export async function getDriverDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const driver = await AdminService.getDriverDetails(id);
    res.status(200).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
}

export async function updateDriverStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const driver = await AdminService.updateDriverStatus(id, status);
    res.status(200).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
}

export async function getDeliveryPricing(req: Request, res: Response, next: NextFunction) {
  try {
    const pricing = await AdminService.getDeliveryPricing();
    res.status(200).json({ success: true, data: pricing });
  } catch (error) {
    next(error);
  }
}

export async function updateDeliveryPricing(req: Request, res: Response, next: NextFunction) {
  try {
    const pricing = await AdminService.updateDeliveryPricing(req.body);
    res.status(200).json({ success: true, data: pricing });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 8. FINANCE & PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

export async function listTransactions(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, gateway, startDate, endDate } = req.query;
    const transactions = await AdminService.listTransactions({
      status: status as string,
      gateway: gateway as string,
      startDate: startDate as string,
      endDate: endDate as string,
    });
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
}

export async function listPayouts(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, type } = req.query;
    const payouts = await AdminService.listPayouts({
      status: status as string,
      type: type as string,
    });
    res.status(200).json({ success: true, data: payouts });
  } catch (error) {
    next(error);
  }
}

export async function processPayout(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const adminId = req.user!.sub;
    const payout = await AdminService.processPayout(id, adminId);
    res.status(200).json({ success: true, data: payout });
  } catch (error) {
    next(error);
  }
}

export async function bulkProcessPayouts(req: Request, res: Response, next: NextFunction) {
  try {
    const { payoutIds } = req.body;
    const adminId = req.user!.sub;
    const result = await AdminService.bulkProcessPayouts(payoutIds, adminId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 9. PROMOTIONS
// ══════════════════════════════════════════════════════════════════════════════

export async function listPromotions(req: Request, res: Response, next: NextFunction) {
  try {
    const { active } = req.query;
    const promotions = await AdminService.listPromotions({
      active: active === 'true',
    });
    res.status(200).json({ success: true, data: promotions });
  } catch (error) {
    next(error);
  }
}

export async function createPromotion(req: Request, res: Response, next: NextFunction) {
  try {
    const promotion = await AdminService.createPromotion(req.body);
    res.status(201).json({ success: true, data: promotion });
  } catch (error) {
    next(error);
  }
}

export async function updatePromotion(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const promotion = await AdminService.updatePromotion(id, req.body);
    res.status(200).json({ success: true, data: promotion });
  } catch (error) {
    next(error);
  }
}

export async function deletePromotion(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await AdminService.deletePromotion(id);
    res.status(200).json({ success: true, message: 'Promotion deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 10. MESSAGES & SUPPORT TICKETS
// ══════════════════════════════════════════════════════════════════════════════

export async function listTickets(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, priority } = req.query;
    const tickets = await AdminService.listTickets({
      status: status as string,
      priority: priority as string,
    });
    res.status(200).json({ success: true, data: tickets });
  } catch (error) {
    next(error);
  }
}

export async function getTicketDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const ticket = await AdminService.getTicketDetails(id);
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
}

export async function replyToTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminId = req.user!.sub;
    const reply = await AdminService.replyToTicket(id, message, adminId);
    res.status(200).json({ success: true, data: reply });
  } catch (error) {
    next(error);
  }
}

export async function updateTicketStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const ticket = await AdminService.updateTicketStatus(id, status);
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
}

export async function updateTicketPriority(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { priority } = req.body;
    const ticket = await AdminService.updateTicketPriority(id, priority);
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 11. NOTIFICATIONS & BROADCASTS
// ══════════════════════════════════════════════════════════════════════════════

export async function sendBroadcast(req: Request, res: Response, next: NextFunction) {
  try {
    const adminId = req.user!.sub;
    const broadcast = await AdminService.sendBroadcast(req.body, adminId);
    res.status(200).json({ success: true, data: broadcast });
  } catch (error) {
    next(error);
  }
}

export async function getBroadcastHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const history = await AdminService.getBroadcastHistory();
    res.status(200).json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 12. ANALYTICS & REPORTS
// ══════════════════════════════════════════════════════════════════════════════

export async function getRevenueAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate, groupBy } = req.query;
    const analytics = await AdminService.getRevenueAnalytics({
      startDate: startDate as string,
      endDate: endDate as string,
      groupBy: groupBy as string,
    });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
}

export async function getOrderAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate } = req.query;
    const analytics = await AdminService.getOrderAnalytics({
      startDate: startDate as string,
      endDate: endDate as string,
    });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
}

export async function getUserAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate } = req.query;
    const analytics = await AdminService.getUserAnalytics({
      startDate: startDate as string,
      endDate: endDate as string,
    });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
}

export async function getPerformanceMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const metrics = await AdminService.getPerformanceMetrics();
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 13. REVIEWS & COMPLAINTS
// ══════════════════════════════════════════════════════════════════════════════

export async function listReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, targetType } = req.query;
    const reviews = await AdminService.listReviews({
      status: status as string,
      targetType: targetType as string,
    });
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
}

export async function flagReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const review = await AdminService.flagReview(id, reason);
    res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function hideReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const review = await AdminService.hideReview(id);
    res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await AdminService.deleteReview(id);
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// 15. SETTINGS
// ══════════════════════════════════════════════════════════════════════════════

export async function getSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await AdminService.getSettings();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await AdminService.updateSettings(req.body);
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function getIntegrationStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const status = await AdminService.getIntegrationStatus();
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
}
