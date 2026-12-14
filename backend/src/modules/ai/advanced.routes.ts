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

// System Health & Monitoring
router.get('/health', advancedAIController.getSystemHealth.bind(advancedAIController));
router.post('/health/start', advancedAIController.startMonitoring.bind(advancedAIController));
router.post('/health/stop', advancedAIController.stopMonitoring.bind(advancedAIController));
router.get('/alerts', adminOnly, advancedAIController.getAlerts.bind(advancedAIController));
router.post('/alerts/:id/acknowledge', adminOnly, advancedAIController.acknowledgeAlert.bind(advancedAIController));
router.post('/alerts/:id/resolve', adminOnly, advancedAIController.resolveAlert.bind(advancedAIController));

// Error Recovery
router.get('/recovery/stats', advancedAIController.getRecoveryStats.bind(advancedAIController));
router.get('/recovery/logs', adminOnly, advancedAIController.getRecoveryLogs.bind(advancedAIController));

// Fraud Detection
router.post('/fraud/check', advancedAIController.checkFraud.bind(advancedAIController));
router.get('/fraud/stats', advancedAIController.getFraudStats.bind(advancedAIController));
router.get('/fraud/detections', adminOnly, advancedAIController.getFraudDetections.bind(advancedAIController));
router.post('/fraud/detections/:id/review', adminOnly, advancedAIController.reviewFraudDetection.bind(advancedAIController));

// Comprehensive Metrics Dashboard
router.get('/metrics', advancedAIController.getMetrics.bind(advancedAIController));

export default router;
