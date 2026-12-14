/**
 * ════════════════════════════════════════════════════════════════════════════
 * ADVANCED AI FEATURES CONTROLLER
 * System Monitor, Error Recovery, Fraud Detection
 * ════════════════════════════════════════════════════════════════════════════
 */

import { Request, Response } from 'express';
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
