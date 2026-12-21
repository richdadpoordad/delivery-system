/**
 * ════════════════════════════════════════════════════════════════════════════
 * ADVANCED AI FEATURES CONTROLLER
 * System Monitor, Error Recovery, Fraud Detection
 * ════════════════════════════════════════════════════════════════════════════
 */

import { Request, Response } from 'express';
import { publishRealtime } from '../../lib/realtime';
import { systemMonitorService } from './system-monitor.service';
import { errorRecoveryService } from './error-recovery.service';
import { fraudDetectionService } from './fraud-detection.service';
import { logger } from '../../utils/logger';

export class AdvancedAIController {
  /**
   * GET /api/ai/advanced/health
   * Get system health summary
   */
  async getSystemHealth(req: Request, res: Response) {
    try {
      const health = await systemMonitorService.getHealthSummary();
      
      res.json({
        success: true,
        data: health,
      });
    } catch (error) {
      logger.error({ err: error }, 'Get system health failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get system health',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/health/start
   * Start system monitoring
   */
  async startMonitoring(req: Request, res: Response) {
    try {
      systemMonitorService.startMonitoring();
      
      res.json({
        success: true,
        message: 'System monitoring started',
      });
    } catch (error) {
      logger.error({ err: error }, 'Start monitoring failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to start monitoring',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/health/stop
   * Stop system monitoring
   */
  async stopMonitoring(req: Request, res: Response) {
    try {
      systemMonitorService.stopMonitoring();
      
      res.json({
        success: true,
        message: 'System monitoring stopped',
      });
    } catch (error) {
      logger.error({ err: error }, 'Stop monitoring failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to stop monitoring',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/recovery/stats
   * Get error recovery statistics
   */
  async getRecoveryStats(req: Request, res: Response) {
    try {
      const hours = parseInt(req.query.hours as string) || 24;
      const stats = await errorRecoveryService.getRecoveryStats(hours);
      
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error({ err: error }, 'Get recovery stats failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get recovery statistics',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/fraud/check
   * Run fraud check on order
   */
  async checkFraud(req: Request, res: Response) {
    try {
      const { userId, orderId, paymentMethod, amount, ipAddress, deviceId, userAgent, metadata } = req.body;

      if (!orderId && !userId) {
        return res.status(400).json({
          success: false,
          message: 'Either userId or orderId is required',
        });
      }

      const result = await fraudDetectionService.checkOrder({
        userId,
        orderId,
        paymentMethod,
        amount,
        ipAddress,
        deviceId,
        userAgent,
        metadata,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error({ err: error }, 'Fraud check failed:');
      res.status(500).json({
        success: false,
        message: 'Fraud check failed',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/fraud/stats
   * Get fraud detection statistics
   */
  async getFraudStats(req: Request, res: Response) {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const stats = await fraudDetectionService.getFraudStats(days);
      
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error({ err: error }, 'Get fraud stats failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get fraud statistics',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/recovery/logs
   * List recent error recovery attempts (admin)
   */
  async getRecoveryLogs(req: Request, res: Response) {
    try {
      const hours = parseInt(req.query.hours as string) || 24;
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await errorRecoveryService.getRecoveries({ hours, limit });

      res.json({ success: true, data: logs });
    } catch (error) {
      logger.error({ err: error }, 'Get recovery logs failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get recovery logs',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/fraud/detections
   * List fraud detections for admin review
   */
  async getFraudDetections(req: Request, res: Response) {
    try {
      const result = await fraudDetectionService.getDetections({
        riskLevel: req.query.riskLevel as string | undefined,
        actionTaken: req.query.actionTaken as string | undefined,
        adminReviewed:
          req.query.reviewed === 'true'
            ? true
            : req.query.reviewed === 'false'
              ? false
              : undefined,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 50,
      });

      res.json({ success: true, data: result });
    } catch (error) {
      logger.error({ err: error }, 'Get fraud detections failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get fraud detections',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/fraud/detections/:id/review
   * Mark a fraud detection as reviewed (admin)
   */
  async reviewFraudDetection(req: Request, res: Response) {
    try {
      const { isConfirmedFraud, reviewNotes } = req.body;
      const detection = await fraudDetectionService.reviewDetection(
        req.params.id,
        req.user!.sub,
        { isConfirmedFraud, reviewNotes }
      );

      res.json({ success: true, data: detection });
    } catch (error) {
      logger.error({ err: error }, 'Review fraud detection failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to review fraud detection',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/alerts
   * List system alerts (admin)
   */
  async getAlerts(req: Request, res: Response) {
    try {
      const alerts = await systemMonitorService.getAlerts({
        status: req.query.status as string | undefined,
        severity: req.query.severity as string | undefined,
        limit: parseInt(req.query.limit as string) || 50,
      });

      res.json({ success: true, data: alerts });
    } catch (error) {
      logger.error({ err: error }, 'Get alerts failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get alerts',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/alerts/:id/acknowledge
   */
  async acknowledgeAlert(req: Request, res: Response) {
    try {
      const alert = await systemMonitorService.acknowledgeAlert(req.params.id, req.user!.sub);
      res.json({ success: true, data: alert });
    } catch (error) {
      logger.error({ err: error }, 'Acknowledge alert failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to acknowledge alert',
        error: (error as Error).message,
      });
    }
  }

  /**
   * POST /api/ai/advanced/alerts/:id/resolve
   */
  async resolveAlert(req: Request, res: Response) {
    try {
      const alert = await systemMonitorService.resolveAlert(
        req.params.id,
        req.user!.sub,
        req.body?.resolution
      );
      res.json({ success: true, data: alert });
    } catch (error) {
      logger.error({ err: error }, 'Resolve alert failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to resolve alert',
        error: (error as Error).message,
      });
    }
  }

  /**
   * GET /api/ai/advanced/metrics
   * Get comprehensive metrics dashboard
   */
  async getMetrics(req: Request, res: Response) {
    try {
      const [health, recoveryStats, fraudStats] = await Promise.all([
        systemMonitorService.getHealthSummary(),
        errorRecoveryService.getRecoveryStats(24),
        fraudDetectionService.getFraudStats(7),
      ]);

      res.json({
        success: true,
        data: {
          systemHealth: health,
          errorRecovery: recoveryStats,
          fraudDetection: fraudStats,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error({ err: error }, 'Get metrics failed:');
      res.status(500).json({
        success: false,
        message: 'Failed to get metrics',
        error: (error as Error).message,
      });
    }
  }
}

export const advancedAIController = new AdvancedAIController();
