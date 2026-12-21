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

// Documents
router.get('/documents', DriverController.getDocuments);
router.post('/documents', DriverController.createDocument);
router.patch('/documents/:id', DriverController.updateDocument);
router.delete('/documents/:id', DriverController.deleteDocument);

// Payouts
router.get('/payouts', DriverController.getPayouts);
router.post('/payouts', DriverController.requestPayout);

// Location tracking
router.patch('/location', DriverController.updateLocation);
router.patch('/online', DriverController.toggleOnline);

export default router;
