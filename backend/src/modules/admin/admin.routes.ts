import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { Role } from '../../types/enums';
import * as AdminController from './admin.controller';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize(Role.ADMIN));

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD STATS
// ══════════════════════════════════════════════════════════════════════════════

router.get('/stats', AdminController.getAdminStats);

// ══════════════════════════════════════════════════════════════════════════════
// USERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════

router.get('/users', AdminController.getAllUsers);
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

router.get('/drivers/available', AdminController.getAvailableDrivers);

export default router;
