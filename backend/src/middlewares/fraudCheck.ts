/**
 * ════════════════════════════════════════════════════════════════════════════
 * FRAUD CHECK MIDDLEWARE
 * Automatic fraud detection for orders and payments
 * ════════════════════════════════════════════════════════════════════════════
 */

import { Request, Response, NextFunction } from 'express';
import { fraudDetectionService } from '../modules/ai/fraud-detection.service';
import { logger } from '../utils/logger';

/**
 * Middleware to automatically check orders for fraud before processing
 */
export async function fraudCheckMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Only run fraud check for order creation and payment initiation
    if (
      !(req.path.includes('/orders') && req.method === 'POST') &&
      !(req.path.includes('/payments/initiate') && req.method === 'POST')
    ) {
      return next();
    }

    const userId = req.user?.sub;
    const { total, paymentMethod } = req.body;
    
    // Get IP and device info
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.ip;
    const userAgent = req.headers['user-agent'];
    const deviceId = req.headers['x-device-id'] as string;

    logger.info(`Running automatic fraud check for user ${userId} on ${req.path}`);

    // Run fraud check
    const fraudResult = await fraudDetectionService.checkOrder({
      userId,
      amount: total,
      paymentMethod,
      ipAddress,
      deviceId,
      userAgent,
      metadata: {
        path: req.path,
        method: req.method,
      },
    });

    // Attach fraud result to request for use in controller
    (req as any).fraudCheck = fraudResult;

    // Block if fraud is detected
    if (fraudResult.actionTaken === 'BLOCK') {
      logger.warn(`🚫 Order blocked due to fraud detection: userId=${userId}, riskScore=${fraudResult.riskScore}`);
      
      return res.status(403).json({
        success: false,
        message: 'Transaction blocked for security reasons. Please contact support if you believe this is an error.',
        code: 'FRAUD_DETECTED',
        riskLevel: fraudResult.riskLevel,
      });
    }

    // Flag for manual review (but allow to proceed)
    if (fraudResult.actionTaken === 'MANUAL_REVIEW') {
      logger.warn(`⚠️ Order flagged for manual review: userId=${userId}, riskScore=${fraudResult.riskScore}`);
      // Admin will be notified through the system alerts
    }

    next();

  } catch (error) {
    logger.error({ err: error }, 'Fraud check middleware failed');
    // On error, allow request to proceed (fail open)
    next();
  }
}
