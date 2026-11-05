import { Request, Response, NextFunction } from 'express';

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

  if (err instanceof AppError) {
    // Log expected errors
    console.warn(`[AppError] ${new Date().toISOString()} | IP: ${ip} | Status: ${err.statusCode} | ${err.message}`);
    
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
