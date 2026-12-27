import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as AutomationController from './automation.controller';

const router = Router();
const opsRoles = authorize('ADMIN', 'ADMINISTRATOR', 'DISPATCHER');

router.use(authenticate, opsRoles);

router.get('/workflows', AutomationController.getWorkflows);
router.put('/workflows/:id', AutomationController.upsertWorkflow);
router.post('/workflows/:id/kill-switch', AutomationController.setWorkflowKillSwitch);
router.post('/kill-switch', AutomationController.setGlobalKill);
router.post('/trigger', AutomationController.triggerAutomation);
router.get('/runs', AutomationController.getAutomationRuns);
router.get('/approvals', AutomationController.getApprovals);
router.post('/approvals/:id/decide', AutomationController.decideApproval);
router.get('/model-status', AutomationController.getModelStatus);
router.post('/eta-predict', AutomationController.predictEta);

export default router;
