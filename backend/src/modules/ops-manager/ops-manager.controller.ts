import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import {
  acknowledgeOpsAlert,
  assessDriverForApproval,
  escalateUnacknowledgedCriticalAlerts,
  generateDailyOpsReport,
  listOpsActions,
  listOpsAlerts,
  raiseOpsAlert,
  undoOpsAction,
} from './ops-manager.service';
import type { AlertSeverity } from './ops-manager.types';

export async function getAlerts(req: Request, res: Response) {
  const severity = req.query.severity as AlertSeverity | undefined;
  res.json({ success: true, alerts: listOpsAlerts(severity) });
}

export async function acknowledgeAlert(req: Request, res: Response) {
  const updated = acknowledgeOpsAlert(req.params.id, req.user?.sub || 'admin');
  if (!updated) return res.status(404).json({ success: false, message: 'Alert not found' });
  res.json({ success: true, alert: updated });
}

export async function createTestAlert(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = z
      .object({
        severity: z.enum(['CRITICAL', 'HIGH', 'NORMAL']),
        category: z.enum([
          'payment_failure',
          'suspected_breach',
          'system_or_ai_down',
          'stuck_order',
          'no_available_driver',
          'unusual_refunds',
          'low_stock',
          'slow_responses',
          'rising_ai_cost',
        ]),
        title: z.string().min(2).max(120),
        cause: z.string().min(2).max(300),
        actionTaken: z.string().min(2).max(300),
        adminActionRequired: z.string().min(2).max(300),
      })
      .parse(req.body);
    const alert = raiseOpsAlert(parsed);
    res.status(201).json({ success: true, alert });
  } catch (err) {
    next(err);
  }
}

export async function escalateAlerts(_req: Request, res: Response) {
  const escalated = escalateUnacknowledgedCriticalAlerts(0);
  res.json({ success: true, escalatedCount: escalated.length, escalated });
}

export async function getActions(_req: Request, res: Response) {
  res.json({ success: true, actions: listOpsActions() });
}

export async function undoAction(req: Request, res: Response) {
  const updated = undoOpsAction(req.params.actionId, req.user?.sub || 'admin');
  if (!updated) return res.status(404).json({ success: false, message: 'Action not found' });
  res.json({ success: true, action: updated });
}

export async function prescreenDrivers(_req: Request, res: Response, next: NextFunction) {
  try {
    const pendingDrivers = await prisma.driver.findMany({
      where: { isVerified: false },
      include: {
        user: { select: { id: true, fullName: true, name: true, phone: true, isEmailVerified: true } },
        _count: { select: { documents: true } },
      },
      take: 25,
    });

    const assessments = await Promise.all(
      pendingDrivers.map((d) =>
        assessDriverForApproval({
          driverId: d.id,
          userId: d.userId,
          fullName: d.user?.fullName || d.user?.name,
          phone: d.user?.phone,
          vehicleType: d.vehicleType,
          licenseNumber: d.licenseNumber,
          licensePlate: d.licensePlate,
          isEmailVerified: d.user?.isEmailVerified,
          documentCount: d._count?.documents ?? 0,
        }),
      ),
    );
    res.json({ success: true, count: assessments.length, assessments });
  } catch (err) {
    next(err);
  }
}

export async function getDailyReport(_req: Request, res: Response, next: NextFunction) {
  try {
    const report = await generateDailyOpsReport();
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
}
