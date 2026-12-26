import { Router } from 'express';
import driverController from './driver.controller';
import { authenticate } from '../../middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Dashboard
router.get('/dashboard', driverController.getDashboard.bind(driverController));

// Status management
router.put('/status', driverController.updateStatus.bind(driverController));

// Delivery requests
router.post('/requests/:requestId/accept', driverController.acceptRequest.bind(driverController));
router.post('/requests/:requestId/reject', driverController.rejectRequest.bind(driverController));

// Active deliveries
router.put('/deliveries/:deliveryId/status', driverController.updateDeliveryStatus.bind(driverController));

// GPS tracking
router.post('/location', driverController.updateLocation.bind(driverController));

// Earnings & History
router.get('/earnings', driverController.getEarnings.bind(driverController));
router.get('/history', driverController.getHistory.bind(driverController));

// Performance
router.get('/performance', driverController.getPerformance.bind(driverController));

// Profile
router.get('/profile', driverController.getProfile.bind(driverController));
router.put('/profile', driverController.updateProfile.bind(driverController));

export default router;
