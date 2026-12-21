import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import * as DriverService from './driver.service';

async function getOrCreateDriver(userId: string) {
  let driver = await prisma.driver.findUnique({ where: { userId } });
  if (!driver) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError(404, 'Driver profile not found');
    driver = await prisma.driver.create({
      data: {
        userId,
        vehicleType: 'MOTORCYCLE',
        isOnline: false,
        isVerified: false,
      },
    });
  }
  return driver;
}

export async function getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const stats = await DriverService.getDriverStats(driver.id);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const orders = await DriverService.getDriverOrders(driver.id);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function getAvailableOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const { radiusKm } = req.query;
    const orders = await DriverService.getAvailableOrders(
      driver.latitude || undefined,
      driver.longitude || undefined,
      radiusKm ? parseFloat(radiusKm as string) : 10
    );
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function acceptOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const order = await DriverService.acceptOrder(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function updateLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const { latitude, longitude, heading, speed, accuracy } = req.body;
    
    if (!latitude || !longitude) {
      throw new AppError(400, 'Latitude and longitude are required');
    }
    
    const updated = await DriverService.updateLocation(
      driver.id, 
      latitude, 
      longitude,
      heading,
      speed,
      accuracy
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function toggleOnline(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const { isOnline } = req.body;
    const updated = await DriverService.toggleOnlineStatus(driver.id, isOnline);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function markPickedUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const order = await DriverService.markPickedUp(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function markDelivered(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    
    const order = await DriverService.markDelivered(req.params.id, driver.id);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function getDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const documents = await prisma.driverDocument.findMany({
      where: { driverId: driver.id },
      orderBy: { uploadDate: 'desc' },
    });
    res.json({ success: true, data: documents });
  } catch (err) {
    next(err);
  }
}

export async function createDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const { name, type, status, uploadDate, expiryDate, fileSize, required, dataUrl } = req.body;
    if (!name || !type) throw new AppError(400, 'Document name and type are required');
    const document = await prisma.driverDocument.create({
      data: {
        driverId: driver.id,
        name: String(name).trim(),
        type: String(type).trim(),
        status: status || 'pending',
        uploadDate: uploadDate ? new Date(uploadDate) : new Date(),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        fileSize: fileSize || null,
        required: Boolean(required),
        dataUrl: dataUrl || null,
      },
    });
    res.status(201).json({ success: true, data: document });
  } catch (err) {
    next(err);
  }
}

export async function updateDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const document = await prisma.driverDocument.findFirst({
      where: { id: req.params.id, driverId: driver.id },
    });
    if (!document) throw new AppError(404, 'Document not found');
    const allowed = ['name', 'type', 'status', 'uploadDate', 'expiryDate', 'fileSize', 'required', 'dataUrl'];
    const data: any = {};
    for (const key of allowed) if (req.body?.[key] !== undefined) data[key] = req.body[key];
    if (data.uploadDate) data.uploadDate = new Date(data.uploadDate);
    if (data.expiryDate) data.expiryDate = new Date(data.expiryDate);
    const updated = await prisma.driverDocument.update({ where: { id: document.id }, data });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const document = await prisma.driverDocument.findFirst({
      where: { id: req.params.id, driverId: driver.id },
    });
    if (!document) throw new AppError(404, 'Document not found');
    await prisma.driverDocument.delete({ where: { id: document.id } });
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    next(err);
  }
}

export async function getPayouts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const payouts = await prisma.payout.findMany({
      where: { driverId: driver.id },
      orderBy: { requestedAt: 'desc' },
    });
    res.json({ success: true, data: payouts });
  } catch (err) {
    next(err);
  }
}

export async function requestPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const driver = await getOrCreateDriver(req.user!.sub);
    const amount = Number(req.body?.amount);
    if (!amount || amount <= 0) throw new AppError(400, 'A valid amount is required');
    const payout = await prisma.payout.create({
      data: {
        recipientId: req.user!.sub,
        driverId: driver.id,
        amount,
        currency: 'ETB',
        method: req.body?.method || 'TELEBIRR',
        bankAccount: req.body?.bankAccount || null,
        status: 'REQUESTED',
      },
    });
    res.status(201).json({ success: true, data: payout });
  } catch (err) {
    next(err);
  }
}
