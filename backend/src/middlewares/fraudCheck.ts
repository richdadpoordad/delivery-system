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
 * Middleware to automatically check orders/payments for fraud before processing.
 * Mounted only on POST /api/orders and POST /api/payments/initiate.
 */
export async function fraudCheckMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.method !== 'POST') {
      return next();
    }

    const userId = req.user?.sub;
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip;
    const userAgent = req.headers['user-agent'];
    const deviceId = req.headers['x-device-id'] as string | undefined;

    const fraudResult = await fraudDetectionService.checkOrder({
      userId,
      orderId: req.body?.orderId,
      amount: req.body?.amount ?? req.body?.total,
      paymentMethod: req.body?.paymentMethod ?? req.body?.method,
      items: req.body?.items,
      ipAddress,
      deviceId,
      userAgent,
      metadata: {
        path: `${req.baseUrl}${req.path}`,
        method: req.method,
      },
    });

    (req as any).fraudCheck = fraudResult;

    if (fraudResult.actionTaken === 'BLOCK') {
      logger.warn(
        `Order blocked due to fraud detection: userId=${userId}, riskScore=${fraudResult.riskScore}`
      );

      return res.status(403).json({
        success: false,
        message:
          'Transaction blocked for security reasons. Please contact support if you believe this is an error.',
        code: 'FRAUD_DETECTED',
        riskLevel: fraudResult.riskLevel,
      });
    }

    if (fraudResult.actionTaken === 'MANUAL_REVIEW') {
      logger.warn(
        `Transaction flagged for manual review: userId=${userId}, riskScore=${fraudResult.riskScore}`
      );
    }

    next();
  } catch (error) {
    logger.error({ err: error }, 'Fraud check middleware failed');
    // Fail open so a fraud-service outage does not take down checkout.
    next();
  }
}
