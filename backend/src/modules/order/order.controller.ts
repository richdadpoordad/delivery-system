import { Request, Response, NextFunction } from 'express';
import * as OrderService from './order.service';
import { ensureOrderThread } from '../messages/messages.service';
import { OrderStatus } from '../../types/enums';
import { withErrorRecovery } from '../ai/error-recovery.service';
import { fraudDetectionService } from '../ai/fraud-detection.service';

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await withErrorRecovery(
      () =>
        OrderService.createOrder({
          ...req.body,
          customerId: req.user!.sub,
        }),
      {
        userId: req.user!.sub,
        endpoint: `${req.baseUrl}${req.path}`,
        method: req.method,
        safeToFallback: false,
      }
    );

    if (order?.id) {
      await fraudDetectionService.attachOrderToLatestDetection(req.user!.sub, order.id);
      ensureOrderThread(order.id).catch(() => undefined);
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.getOrder(req.params.id, req.user!.sub, req.user!.role);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const orders = await OrderService.listOrders(req.user!.sub, req.user!.role);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, reason } = req.body as { status: OrderStatus; reason?: string };
    const order = await OrderService.updateOrderStatus(
      req.params.id,
      status,
      req.user!.sub,
      req.user!.role,
      reason,
    );
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}
