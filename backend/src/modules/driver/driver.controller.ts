import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import * as DriverService from './driver.service';

export async function getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.sub } });
    if (!driver) throw new AppError(404, 'Driver profile not found');
    
    const orders = await DriverService.getDriverOrders(driver.id);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function acceptOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.sub } });
    if (!driver) throw new AppError(404, 'Driver profile not found');
    
    const order = await DriverService.acceptOrder(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function updateLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.sub } });
    if (!driver) throw new AppError(404, 'Driver profile not found');
    
    const { latitude, longitude } = req.body;
    const updated = await DriverService.updateLocation(driver.id, latitude, longitude);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function markPickedUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.sub } });
    if (!driver) throw new AppError(404, 'Driver profile not found');
    
    const order = await DriverService.markPickedUp(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function markDelivered(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.sub } });
    if (!driver) throw new AppError(404, 'Driver profile not found');
    
    const order = await DriverService.markDelivered(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}
