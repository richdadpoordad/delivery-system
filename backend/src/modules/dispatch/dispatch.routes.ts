import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as DispatchController from './dispatch.controller';

const router = Router();

// Find nearby drivers (for dispatch/admin)
router.get('/nearby', authenticate, authorize('ADMIN', 'DISPATCHER'), DispatchController.findNearbyDrivers);

// Assign driver to order (admin/dispatch)
router.post('/assign', authenticate, authorize('ADMIN', 'DISPATCHER'), DispatchController.assignDriver);

// Offer order to driver (for mobile app)
router.post('/offer', authenticate, authorize('ADMIN', 'DISPATCHER'), DispatchController.offerOrder);

// Driver accepts/rejects offer
router.post('/accept', authenticate, authorize('DRIVER'), DispatchController.acceptOffer);
router.post('/reject', authenticate, authorize('DRIVER'), DispatchController.rejectOffer);

export default router;
