import { Request, Response, NextFunction } from 'express';
import { errorRecoveryService } from '../modules/ai/error-recovery.service';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly isOperational = true,
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const ip = req.ip || 'unknown';
  const isProduction = process.env.NODE_ENV === 'production';
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  if (!(err instanceof AppError) || statusCode >= 500) {
    void errorRecoveryService.recordError(err, {
      endpoint: req.originalUrl,
      method: req.method,
      userId: (req as any).user?.sub,
      ip,
    });
  }

  if (err instanceof AppError) {
    // Don't log expected 401 errors on /me endpoint (normal for public pages)
    if (!(statusCode === 401 && req.originalUrl?.includes('/api/auth/me'))) {
      console.warn(`[AppError] ${new Date().toISOString()} | IP: ${ip} | Status: ${err.statusCode} | ${err.message}`);
    }
    
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: 'APP_ERROR',
    });
    return;
  }

  // Unexpected errors - sanitize in production
  const message = err instanceof Error ? err.message : 'Unknown error';
  console.error(`[CriticalError] ${new Date().toISOString()} | IP: ${ip} | ${message}`, err);

  const clientMessage = isProduction 
    ? 'An unexpected error occurred. Please try again.' 
    : message;

  res.status(500).json({
    success: false,
    message: clientMessage,
    code: 'INTERNAL_SERVER_ERROR',
    ...(isProduction ? {} : { details: message }),
  });
}
