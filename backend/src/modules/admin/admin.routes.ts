import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { Role } from '../../types/enums';
import * as AdminController from './admin.controller';

const router = Router();

// All admin routes require authentication and admin/dispatcher role
router.use(authenticate);
router.use(authorize(Role.ADMIN, Role.DISPATCHER));

// ══════════════════════════════════════════════════════════════════════════════
// 1. DASHBOARD OVERVIEW
// ══════════════════════════════════════════════════════════════════════════════

router.get('/dashboard', AdminController.getDashboardOverview);

// ══════════════════════════════════════════════════════════════════════════════
// 2. ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/orders', AdminController.listOrders);
router.get('/orders/:id', AdminController.getOrderDetails);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);
router.post('/orders/:id/assign-driver', AdminController.assignDriver);
router.post('/orders/:id/cancel', AdminController.cancelOrder);
router.post('/orders/:id/refund', AdminController.refundOrder);

// ══════════════════════════════════════════════════════════════════════════════
// 3. USERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/users/:id', AdminController.getUserDetails);
router.post('/users/staff', authorize(Role.ADMIN), AdminController.createStaff);
router.delete('/users/:id', authorize(Role.ADMIN), AdminController.deleteUser);

// ══════════════════════════════════════════════════════════════════════════════
// 4. APPROVALS SYSTEM
// ══════════════════════════════════════════════════════════════════════════════

router.get('/approvals', AdminController.listApprovals);
router.post('/approvals/:id/approve', AdminController.approveApplication);
router.post('/approvals/:id/reject', AdminController.rejectApplication);

// ══════════════════════════════════════════════════════════════════════════════
// 5. VENDORS & SHOPS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/vendors', AdminController.listVendors);
router.get('/vendors/:id', AdminController.getVendorDetails);
router.patch('/vendors/:id/status', AdminController.updateVendorStatus);
router.patch('/vendors/:id/commission', authorize(Role.ADMIN), AdminController.updateVendorCommission);
router.patch('/vendors/:id/featured', AdminController.toggleVendorFeatured);

// ══════════════════════════════════════════════════════════════════════════════
// 6. CATALOG MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/products', AdminController.listProducts);
router.post('/products/:id/approve', AdminController.approveProduct);
router.post('/products/:id/flag', AdminController.flagProduct);
router.delete('/products/:id', authorize(Role.ADMIN), AdminController.deleteProduct);

// ══════════════════════════════════════════════════════════════════════════════
// 7. DRIVERS & FLEET
// ══════════════════════════════════════════════════════════════════════════════

router.get('/drivers', AdminController.listDrivers);
router.get('/drivers/:id', AdminController.getDriverDetails);
router.patch('/drivers/:id/status', AdminController.updateDriverStatus);
router.get('/delivery/pricing', AdminController.getDeliveryPricing);
router.patch('/delivery/pricing', authorize(Role.ADMIN), AdminController.updateDeliveryPricing);

// ══════════════════════════════════════════════════════════════════════════════
// 8. FINANCE & PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/finance/transactions', AdminController.listTransactions);
router.get('/finance/payouts', AdminController.listPayouts);
router.post('/finance/payouts/:id/process', authorize(Role.ADMIN), AdminController.processPayout);
router.post('/finance/payouts/bulk', authorize(Role.ADMIN), AdminController.bulkProcessPayouts);

// ══════════════════════════════════════════════════════════════════════════════
// 9. PROMOTIONS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/promotions', AdminController.listPromotions);
router.post('/promotions', authorize(Role.ADMIN), AdminController.createPromotion);
router.patch('/promotions/:id', authorize(Role.ADMIN), AdminController.updatePromotion);
router.delete('/promotions/:id', authorize(Role.ADMIN), AdminController.deletePromotion);

// ══════════════════════════════════════════════════════════════════════════════
// 10. SUPPORT TICKETS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/support/tickets', AdminController.listTickets);
router.get('/support/tickets/:id', AdminController.getTicketDetails);
router.post('/support/tickets/:id/reply', AdminController.replyToTicket);
router.patch('/support/tickets/:id/status', AdminController.updateTicketStatus);
router.patch('/support/tickets/:id/priority', AdminController.updateTicketPriority);

// ══════════════════════════════════════════════════════════════════════════════
// 11. NOTIFICATIONS & BROADCASTS
// ══════════════════════════════════════════════════════════════════════════════

router.post('/notifications/broadcast', authorize(Role.ADMIN), AdminController.sendBroadcast);
router.get('/notifications/history', AdminController.getBroadcastHistory);

// ══════════════════════════════════════════════════════════════════════════════
// 12. ANALYTICS & REPORTS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/analytics/revenue', AdminController.getRevenueAnalytics);
router.get('/analytics/orders', AdminController.getOrderAnalytics);
router.get('/analytics/users', AdminController.getUserAnalytics);
router.get('/analytics/performance', AdminController.getPerformanceMetrics);

// ══════════════════════════════════════════════════════════════════════════════
// 13. REVIEWS & COMPLAINTS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/reviews', AdminController.listReviews);
router.post('/reviews/:id/flag', AdminController.flagReview);
router.post('/reviews/:id/hide', AdminController.hideReview);
router.delete('/reviews/:id', authorize(Role.ADMIN), AdminController.deleteReview);

// ══════════════════════════════════════════════════════════════════════════════
// 15. SETTINGS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/settings', AdminController.getSettings);
router.patch('/settings', authorize(Role.ADMIN), AdminController.updateSettings);
router.get('/settings/integrations', AdminController.getIntegrationStatus);

export default router;
