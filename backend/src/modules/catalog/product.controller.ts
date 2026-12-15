import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categoryId, vendorId, q, page = '1', limit = '20' } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await prisma.product.findMany({
      where: {
        isAvailable: true,
        ...(categoryId && { categoryId }),
        ...(vendorId && { vendorId }),
        ...(q && { name: { contains: q, mode: 'insensitive' } }),
      },
      include: {
        vendor: {
          select: {
            id: true,
            storeName: true,
            logoUrl: true,
            rating: true,
            category: true,
            deliveryFee: true,
            avgPrepTime: true,
            city: true,
          },
        },
        category: true,
      },
      skip,
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { vendor: true, category: true },
    });
    if (!product) throw new AppError(404, 'Product not found');
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Find the vendor record for the authenticated user
    const vendor = await prisma.vendor.findUnique({ where: { userId: req.user!.sub } });
    if (!vendor) throw new AppError(403, 'Vendor profile not found');

    const product = await prisma.product.create({
      data: { ...req.body, vendorId: vendor.id },
    });
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const vendor = await prisma.vendor.findUnique({ where: { userId: req.user!.sub } });
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) throw new AppError(404, 'Product not found');
    if ((req.user!.role as any) !== 'ADMIN' && product.vendorId !== vendor?.id) {
      throw new AppError(403, 'Not authorised to update this product');
    }
    const updated = await prisma.product.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
}
