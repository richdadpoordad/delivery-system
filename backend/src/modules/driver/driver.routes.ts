import { Router } from 'express';
import driverController from './driver.controller';
import { authenticate, authorize } from '../../middlewares/authenticate';

const router = Router();

// All routes require authentication and driver/courier/admin role
router.use(authenticate, authorize('DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN', 'ADMINISTRATOR'));

// Dashboard & Order Flow
router.get('/dashboard', driverController.getDashboard.bind(driverController));
router.get('/stats', driverController.getStats.bind(driverController));
router.get('/orders', driverController.getAssignedOrders.bind(driverController));
router.get('/orders/available', driverController.getAvailableOrders.bind(driverController));
router.post('/orders/:orderId/accept', driverController.acceptOrder.bind(driverController));
router.post('/orders/:orderId/picked-up', driverController.markPickedUp.bind(driverController));
router.post('/orders/:orderId/delivered', driverController.markDelivered.bind(driverController));

// Status management
router.put('/status', driverController.updateStatus.bind(driverController));

// Delivery requests
router.post('/requests/:requestId/accept', driverController.acceptRequest.bind(driverController));
router.post('/requests/:requestId/reject', driverController.rejectRequest.bind(driverController));

// Active deliveries
router.put('/deliveries/:deliveryId/status', driverController.updateDeliveryStatus.bind(driverController));

// GPS tracking
router.post('/location', driverController.updateLocation.bind(driverController));

// Earnings, Payouts, Documents & History
router.get('/earnings', driverController.getEarnings.bind(driverController));
router.get('/payouts', driverController.getPayouts.bind(driverController));
router.post('/payouts', driverController.requestPayout.bind(driverController));
router.get('/documents', driverController.getDocuments.bind(driverController));
router.post('/documents', driverController.createDocument.bind(driverController));
router.patch('/documents/:docId', driverController.updateDocument.bind(driverController));
router.get('/history', driverController.getHistory.bind(driverController));

// Performance
router.get('/performance', driverController.getPerformance.bind(driverController));

// Profile
router.get('/profile', driverController.getProfile.bind(driverController));
router.put('/profile', driverController.updateProfile.bind(driverController));

export default router;
