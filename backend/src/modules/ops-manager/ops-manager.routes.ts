import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as OpsController from './ops-manager.controller';

const router = Router();
const adminOps = authorize('ADMIN', 'ADMINISTRATOR', 'DISPATCHER');

router.use(authenticate, adminOps);

router.get('/alerts', OpsController.getAlerts);
router.post('/alerts', OpsController.createTestAlert);
router.post('/alerts/:id/acknowledge', OpsController.acknowledgeAlert);
router.post('/alerts/escalate', OpsController.escalateAlerts);
router.get('/actions', OpsController.getActions);
router.post('/undo/:actionId', OpsController.undoAction);
router.post('/drivers/prescreen', OpsController.prescreenDrivers);
router.get('/daily-report', OpsController.getDailyReport);

export default router;
