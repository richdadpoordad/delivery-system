/**
 * ════════════════════════════════════════════════════════════════════════════
 * ADVANCED AI FEATURES ROUTES
 * System Monitor, Error Recovery, Fraud Detection endpoints
 * ════════════════════════════════════════════════════════════════════════════
 */

import { Router } from 'express';
import { advancedAIController } from './advanced.controller';
import { authenticate, authorize } from '../../middlewares/authenticate';

const router = Router();
const adminOnly = authorize('ADMIN', 'ADMINISTRATOR');

// All routes require authentication
router.use(authenticate);

// System Health & Monitoring (admin only)
router.get('/health', adminOnly, advancedAIController.getSystemHealth.bind(advancedAIController));
router.post('/health/start', adminOnly, advancedAIController.startMonitoring.bind(advancedAIController));
router.post('/health/stop', adminOnly, advancedAIController.stopMonitoring.bind(advancedAIController));
router.get('/alerts', adminOnly, advancedAIController.getAlerts.bind(advancedAIController));
router.post('/alerts/:id/acknowledge', adminOnly, advancedAIController.acknowledgeAlert.bind(advancedAIController));
router.post('/alerts/:id/resolve', adminOnly, advancedAIController.resolveAlert.bind(advancedAIController));

// Error Recovery (admin only)
router.get('/recovery/stats', adminOnly, advancedAIController.getRecoveryStats.bind(advancedAIController));
router.get('/recovery/logs', adminOnly, advancedAIController.getRecoveryLogs.bind(advancedAIController));

// Fraud Detection (admin/internal only)
router.post('/fraud/check', adminOnly, advancedAIController.checkFraud.bind(advancedAIController));
router.get('/fraud/stats', adminOnly, advancedAIController.getFraudStats.bind(advancedAIController));
router.get('/fraud/detections', adminOnly, advancedAIController.getFraudDetections.bind(advancedAIController));
router.post('/fraud/detections/:id/review', adminOnly, advancedAIController.reviewFraudDetection.bind(advancedAIController));

// Comprehensive Metrics Dashboard (admin only)
router.get('/metrics', adminOnly, advancedAIController.getMetrics.bind(advancedAIController));

export default router;
