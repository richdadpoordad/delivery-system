import { Request, Response, NextFunction } from 'express';

// Audit log interface
export interface AuditLog {
  timestamp: string;
  ip: string;
  userId?: string;
  action: string;
  resource: string;
  method: string;
  path: string;
  statusCode?: number;
  result: 'success' | 'failure' | 'rejected';
  reason?: string;
  userAgent?: string;
}

// In-memory audit log storage (rotate every 10000 entries)
const auditLogs: AuditLog[] = [];
const MAX_AUDIT_LOGS = 10000;

export function logAudit(log: AuditLog) {
  auditLogs.push(log);
  
  // Rotate logs to prevent memory leak
  if (auditLogs.length > MAX_AUDIT_LOGS) {
    auditLogs.shift();
  }

  // Console log all auth events
  if (log.action.includes('auth') || log.result === 'failure') {
    console.log(`[AUDIT] ${log.timestamp} | ${log.action} | ${log.ip} | ${log.result} | ${log.reason || ''}`);
  }

  // TODO: Persist to database for long-term audit trail
  // await prisma.auditLog.create({ data: log });
}

export function getAuditLogs(filter?: { userId?: string; action?: string; limit?: number }) {
  let filtered = auditLogs;
  if (filter?.userId) filtered = filtered.filter(l => l.userId === filter.userId);
  if (filter?.action) filtered = filtered.filter(l => l.action.includes(filter.action as string));
  const limit = filter?.limit || 100;
  return filtered.slice(-limit);
}

export function auditMiddleware(action: string, resource: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.sub || undefined;
    const ip = (req.ip || req.socket.remoteAddress || 'unknown') as string;
    
    // Patch res.json to capture response
    const originalJson = res.json.bind(res);
    res.json = function(data) {
      const log: AuditLog = {
        timestamp: new Date().toISOString(),
        ip,
        userId: userId as string | undefined,
        action,
        resource,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        result: res.statusCode >= 400 ? 'failure' : 'success',
        reason: (data?.message as string) || (data?.error as string),
        userAgent: (req.get('user-agent') as string) || undefined,
      };
      logAudit(log);
      return originalJson(data);
    };

    next();
  };
}

// Export audit logs endpoint (admin only)
export async function getAuditLogEndpoint(req: Request, res: Response) {
  const userRole = (req as any).user?.role;
  if (userRole !== 'ADMIN' && userRole !== 'DISPATCHER') {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }

  const { userId, action, limit } = req.query;
  const logs = getAuditLogs({
    userId: userId as string,
    action: action as string,
    limit: limit ? parseInt(limit as string) : 100,
  });

  res.json({ success: true, data: logs, count: logs.length });
}
