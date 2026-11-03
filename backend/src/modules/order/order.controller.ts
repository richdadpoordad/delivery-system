import { Request, Response, NextFunction } from 'express';
import * as OrderService from './order.service';
import { OrderStatus } from '../../types/enums';

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.createOrder({
      ...req.body,
      customerId: req.user!.sub,
    });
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
    const { status } = req.body as { status: OrderStatus };
    const order = await OrderService.updateOrderStatus(req.params.id, status);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}
