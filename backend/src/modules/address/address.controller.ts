import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

function pickAddress(data: any) {
  return {
    label: typeof data.label === 'string' && data.label.trim() ? data.label.trim().slice(0, 40) : 'Home',
    line1: typeof data.line1 === 'string' ? data.line1.trim() : '',
    line2: typeof data.line2 === 'string' ? data.line2.trim() : null,
    city: typeof data.city === 'string' && data.city.trim() ? data.city.trim() : 'Addis Ababa',
    subCity: typeof data.subCity === 'string' ? data.subCity.trim() : null,
    woreda: typeof data.woreda === 'string' ? data.woreda.trim() : null,
    latitude: data.latitude === '' || data.latitude == null ? null : Number(data.latitude),
    longitude: data.longitude === '' || data.longitude == null ? null : Number(data.longitude),
    isDefault: Boolean(data.isDefault),
  };
}

export async function listMyAddresses(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const addresses = await prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
    res.json({ success: true, data: addresses });
  } catch (err) { next(err); }
}

export async function createAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const data = pickAddress(req.body || {});
    if (!data.line1) throw new AppError(400, 'Address line 1 is required');
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    const count = await prisma.address.count({ where: { userId } });
    const address = await prisma.address.create({ data: { ...data, userId, isDefault: data.isDefault || count === 0 } });
    res.status(201).json({ success: true, data: address });
  } catch (err) { next(err); }
}

export async function updateAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const id = req.params.id;
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError(404, 'Address not found');
    const data = pickAddress({ ...existing, ...req.body });
    if (!data.line1) throw new AppError(400, 'Address line 1 is required');
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId, isDefault: true, id: { not: id } }, data: { isDefault: false } });
    }
    const address = await prisma.address.update({ where: { id }, data });
    res.json({ success: true, data: address });
  } catch (err) { next(err); }
}

export async function deleteAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const id = req.params.id;
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError(404, 'Address not found');
    if (existing.isDefault) {
      const other = await prisma.address.findFirst({ where: { userId, id: { not: id } }, orderBy: { createdAt: 'desc' } });
      if (other) await prisma.address.update({ where: { id: other.id }, data: { isDefault: true } });
    }
    await prisma.address.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function setDefaultAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const id = req.params.id;
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError(404, 'Address not found');
    await prisma.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    const address = await prisma.address.update({ where: { id }, data: { isDefault: true } });
    res.json({ success: true, data: address });
  } catch (err) { next(err); }
}
