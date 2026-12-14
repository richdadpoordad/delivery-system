import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as DriverController from './driver.controller';

const router = Router();

router.use(authenticate);
router.use(authorize('DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN'));

// Dashboard stats
router.get('/stats', DriverController.getStats);

// Orders
router.get('/orders', DriverController.getMyOrders);
router.get('/orders/available', DriverController.getAvailableOrders);
router.post('/orders/:id/accept', DriverController.acceptOrder);
router.patch('/orders/:id/picked-up', DriverController.markPickedUp);
router.patch('/orders/:id/delivered', DriverController.markDelivered);

// Location tracking
router.patch('/location', DriverController.updateLocation);
router.patch('/online', DriverController.toggleOnline);

export default router;
