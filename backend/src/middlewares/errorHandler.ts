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

  // Map well-known operational framework/ORM errors to proper 4xx/503 statuses instead of 500
  const anyErr = err as any;
  let mapped: AppError | null = null;

  if (err instanceof AppError) {
    mapped = err;
  } else if (err instanceof SyntaxError && 'body' in anyErr) {
    mapped = new AppError(400, 'Invalid JSON request body.');
  } else if (anyErr?.name === 'ZodError' && Array.isArray(anyErr?.issues)) {
    res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: anyErr.issues.map((i: any) => ({
        field: Array.isArray(i.path) ? i.path.join('.') || 'form' : 'form',
        message: i.message,
      })),
    });
    return;
  } else if (anyErr?.name === 'TokenExpiredError' || anyErr?.name === 'JsonWebTokenError') {
    mapped = new AppError(401, 'Invalid or expired authentication token.');
  } else if (anyErr?.name === 'PrismaClientKnownRequestError') {
    const code = anyErr.code as string | undefined;
    if (code === 'P2002') mapped = new AppError(409, 'A record with those details already exists.');
    else if (code === 'P2003') mapped = new AppError(400, 'Referenced record does not exist.');
    else if (code === 'P2025') mapped = new AppError(404, 'Requested record was not found.');
    else if (code === 'P1001' || code === 'P1002' || code === 'P1008' || code === 'P1017') {
      mapped = new AppError(503, 'Database service temporarily unavailable. Please retry shortly.');
    }
  } else if (anyErr?.name === 'PrismaClientValidationError') {
    mapped = new AppError(400, 'Invalid request parameters.');
  } else if (anyErr?.name === 'PrismaClientInitializationError') {
    mapped = new AppError(503, 'Database service temporarily unavailable. Please retry shortly.');
  }

  const statusCode = mapped ? mapped.statusCode : 500;

  if (!mapped || statusCode >= 500) {
    try {
      void errorRecoveryService.recordError(err, {
        endpoint: req.originalUrl,
        method: req.method,
        userId: (req as any).user?.sub,
        ip,
      });
    } catch {}
  }

  if (mapped) {
    // Don't log expected 401 errors on /me endpoint (normal for public pages)
    if (!(statusCode === 401 && req.originalUrl?.includes('/api/auth/me'))) {
      console.warn(`[AppError] ${new Date().toISOString()} | IP: ${ip} | Status: ${mapped.statusCode} | ${mapped.message}`);
    }
    
    res.status(mapped.statusCode).json({
      success: false,
      message: mapped.message,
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
