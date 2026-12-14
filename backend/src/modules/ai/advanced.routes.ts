/**
 * ════════════════════════════════════════════════════════════════════════════
 * ADVANCED AI FEATURES ROUTES
 * System Monitor, Error Recovery, Fraud Detection endpoints
 * ════════════════════════════════════════════════════════════════════════════
 */

import { Router } from 'express';
import { advancedAIController } from './advanced.controller';
import { authenticate } from '../../middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// System Health & Monitoring
router.get('/health', advancedAIController.getSystemHealth.bind(advancedAIController));
router.post('/health/start', advancedAIController.startMonitoring.bind(advancedAIController));
router.post('/health/stop', advancedAIController.stopMonitoring.bind(advancedAIController));

// Error Recovery
router.get('/recovery/stats', advancedAIController.getRecoveryStats.bind(advancedAIController));

// Fraud Detection
router.post('/fraud/check', advancedAIController.checkFraud.bind(advancedAIController));
router.get('/fraud/stats', advancedAIController.getFraudStats.bind(advancedAIController));

// Comprehensive Metrics Dashboard
router.get('/metrics', advancedAIController.getMetrics.bind(advancedAIController));

export default router;
