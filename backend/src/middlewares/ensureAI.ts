/**
 * Ensure AI Middleware
 * Checks if AI services are available before processing requests
 */

import { Request, Response, NextFunction } from 'express';
import { ensureAIInitialized, isAIAvailable } from '../modules/ai/lazy-ai';
import { logger } from '../utils/logger';

/**
 * Middleware to ensure AI services are available
 * Returns graceful error if AI is not configured
 */
export async function ensureAI(req: Request, res: Response, next: NextFunction) {
  try {
    // Check if AI is available
    if (!isAIAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'AI features are not configured. Please contact support.',
        code: 'AI_UNAVAILABLE',
      });
    }

    // Ensure AI is initialized (non-blocking for non-critical requests)
    const isCritical = req.path.includes('/chat') || req.path.includes('/classify');
    await ensureAIInitialized(isCritical);

    next();
  } catch (error) {
    logger.error({ err: error }, 'AI initialization check failed');
    res.status(503).json({
      success: false,
      message: 'AI services temporarily unavailable. Please try again.',
      code: 'AI_ERROR',
    });
  }
}

/**
 * Middleware for optional AI features (doesn't block if AI unavailable)
 */
export function optionalAI(req: Request, res: Response, next: NextFunction) {
  if (!isAIAvailable()) {
    // Add flag to request indicating AI is disabled
    (req as any).aiDisabled = true;
  }
  next();
}
