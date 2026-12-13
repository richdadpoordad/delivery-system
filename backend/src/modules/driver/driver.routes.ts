import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as DriverController from './driver.controller';

const router = Router();

router.use(authenticate);

router.get('/orders', authorize('DRIVER', 'COURIER', 'ADMIN'), DriverController.getMyOrders);
router.post('/orders/:id/accept', authorize('DRIVER', 'COURIER'), DriverController.acceptOrder);
router.patch('/orders/:id/picked-up', authorize('DRIVER', 'COURIER'), DriverController.markPickedUp);
router.patch('/orders/:id/delivered', authorize('DRIVER', 'COURIER'), DriverController.markDelivered);
router.patch('/location', authorize('DRIVER', 'COURIER'), DriverController.updateLocation);

export default router;
