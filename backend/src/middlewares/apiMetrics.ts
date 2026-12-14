import { Request, Response, NextFunction } from 'express';
import { systemMonitorService } from '../modules/ai/system-monitor.service';

/**
 * Records request latency and status codes for the AI system monitor.
 */
export function apiMetricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.path === '/health') {
    next();
    return;
  }

  const startedAt = Date.now();

  res.on('finish', () => {
    systemMonitorService.recordApiRequest({
      durationMs: Date.now() - startedAt,
      statusCode: res.statusCode,
      method: req.method,
      path: req.originalUrl || req.path,
    });
  });

  next();
}
