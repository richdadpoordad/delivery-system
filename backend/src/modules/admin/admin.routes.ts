import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { Role } from '../../types/enums';
import * as AdminController from './admin.controller';
import * as VendorPersonalInfoController from '../vendor/vendor-personal-info.controller';

const router = Router();

// All admin routes require authentication and admin role.
// Both the Prisma enum value (ADMIN) and the legacy alias (ADMINISTRATOR) map
// to the same permission level, so both are accepted here.
router.use(authenticate);
router.use(authorize(Role.ADMIN, 'ADMIN', 'ADMINISTRATOR'));

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD STATS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/stats', AdminController.getAdminStats);
router.get('/audit-logs', AdminController.getAuditLogs);

// ══════════════════════════════════════════════════════════════════════════════
// USERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/users', AdminController.getAllUsers);
router.get('/users/:userId/orders', AdminController.getUserOrders);
router.patch('/users/:userId/role', AdminController.updateUserRole);
router.patch('/users/:userId/status', AdminController.updateUserStatus);
router.delete('/users/:userId', AdminController.deleteUser);

// ══════════════════════════════════════════════════════════════════════════════
// ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/orders', AdminController.getAllOrders);
router.get('/orders/:orderId/tracking', AdminController.getOrderTracking);
router.post('/orders/:orderId/assign-driver', AdminController.assignDriver);
router.delete('/orders/:orderId/assign-driver', AdminController.unassignDriver);
router.patch('/orders/:orderId/status', AdminController.forceUpdateStatus);

// ══════════════════════════════════════════════════════════════════════════════
// DRIVERS & FLEET
// ══════════════════════════════════════════════════════════════════════════════

router.get('/drivers', AdminController.getAdminDrivers);
router.get('/drivers/available', AdminController.getAvailableDrivers);
router.patch('/drivers/:driverId/status', AdminController.updateDriverOnlineStatus);
router.patch('/drivers/:driverId/verify', AdminController.verifyDriver);

// ══════════════════════════════════════════════════════════════════════════════
// VENDORS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/vendors', AdminController.getAdminVendors);
router.get('/vendors/:vendorId', AdminController.getAdminVendor);
router.patch('/vendors/:vendorId/status', AdminController.updateVendorStatus);
router.patch('/vendors/:vendorId/featured', AdminController.updateVendorFeatured);
router.patch('/vendors/:vendorId/commission', AdminController.updateVendorCommission);

// Vendor identity records (Fayda). Restricted to administrators; the ID number
// is only ever returned masked, and scans are decrypted per request.
router.get('/vendors/:userId/personal-info', VendorPersonalInfoController.getForAdmin);
router.get('/vendors/:userId/personal-info/id/:side', VendorPersonalInfoController.getIdDocumentForAdmin);

// ══════════════════════════════════════════════════════════════════════════════
// CATALOG / PRODUCTS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.post('/products', AdminController.createAdminProduct);
router.get('/products', AdminController.getAdminProducts);
router.get('/products/:productId', AdminController.getAdminProduct);
router.patch('/products/:productId', AdminController.updateAdminProduct);
router.delete('/products/:productId', AdminController.deleteAdminProduct);
router.post('/products/:productId/approve', AdminController.approveAdminProduct);
router.patch('/products/:productId/approve', AdminController.approveAdminProduct);
router.post('/products/:productId/flag', AdminController.flagAdminProduct);

// ── Support Tickets, Reviews, Promos, Payouts & Broadcasts (Real DB) ────────
router.get('/tickets', AdminController.getAdminTickets);
router.post('/tickets/:ticketId/reply', AdminController.replyAdminTicket);
router.patch('/tickets/:ticketId/status', AdminController.updateAdminTicketStatus);

router.get('/reviews', AdminController.getAdminReviews);
router.patch('/reviews/:reviewId/hide', AdminController.toggleAdminReviewVisibility);
router.delete('/reviews/:reviewId', AdminController.deleteAdminReview);

router.get('/promos', AdminController.getAdminPromos);
router.post('/promos', AdminController.createAdminPromo);
router.patch('/promos/:promoId', AdminController.updateAdminPromo);

router.get('/payouts', AdminController.getAdminPayouts);
router.patch('/payouts/:payoutId/status', AdminController.updateAdminPayoutStatus);

router.get('/broadcasts', AdminController.getAdminBroadcasts);
router.post('/broadcasts', AdminController.createAdminBroadcast);

router.get('/analytics', AdminController.getAdminAnalytics);
router.get('/finance/summary', AdminController.getAdminFinanceSummary);
router.patch('/refunds/:orderId', AdminController.processAdminRefund);
router.get('/settings', AdminController.getAdminSettings);
router.put('/settings', AdminController.updateAdminSettings);

export default router;
