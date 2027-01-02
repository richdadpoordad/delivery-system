import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { cached, invalidateCachePrefix } from '../../lib/cache';

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categoryId, vendorId, q, page = '1', limit = '20' } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const cacheKey = `products:list:${categoryId || ''}:${vendorId || ''}:${(q || '').toLowerCase()}:${page}:${limit}`;

    const products = await cached(cacheKey, 30, () =>
      prisma.product.findMany({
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
      })
    );

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await cached(`products:item:${req.params.id}`, 30, () =>
      prisma.product.findUnique({
        where: { id: req.params.id },
        include: { vendor: true, category: true },
      })
    );
    if (!product) throw new AppError(404, 'Product not found');
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

async function ensureVendorProfile(userId: string) {
  const existing = await prisma.vendor.findUnique({ where: { userId } });
  if (existing) return existing;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, fullName: true, phone: true, email: true },
  });
  return prisma.vendor.create({
    data: {
      userId,
      storeName: user?.fullName || user?.name || 'My Store',
      phone: user?.phone || null,
      email: user?.email || null,
    },
  });
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Find or auto-provision the vendor record for the authenticated user
    const vendor = await ensureVendorProfile(req.user!.sub);

    const product = await prisma.product.create({
      data: { ...req.body, vendorId: vendor.id },
    });
    await invalidateCachePrefix('products:');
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
    await invalidateCachePrefix('products:');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    await invalidateCachePrefix('products:');
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await cached('products:categories', 60, () =>
      prisma.category.findMany({ orderBy: { name: 'asc' } })
    );
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
}

export async function listMarketplace(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const cacheKey = `products:marketplace:${category.toLowerCase()}:${q.toLowerCase()}`;

    const data = await cached(cacheKey, 30, async () => {
      const vendors = await prisma.vendor.findMany({
        where: {
          isOpen: true,
          ...(category && category !== 'All' ? { category: { contains: category, mode: 'insensitive' } } : {}),
          ...(q
            ? {
                OR: [
                  { storeName: { contains: q, mode: 'insensitive' } },
                  { category: { contains: q, mode: 'insensitive' } },
                  { products: { some: { isAvailable: true, name: { contains: q, mode: 'insensitive' } } } },
                ],
              }
            : {}),
        },
        select: {
          id: true,
          storeName: true,
          description: true,
          category: true,
          logoUrl: true,
          coverUrl: true,
          city: true,
          rating: true,
          deliveryFee: true,
          avgPrepTime: true,
          isFeatured: true,
          _count: { select: { orders: true } },
          products: {
            where: {
              isAvailable: true,
              ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
            },
            select: {
              id: true,
              name: true,
              description: true,
              price: true,
              discountPrice: true,
              imageUrl: true,
              category: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 12,
          },
        },
        orderBy: [{ isFeatured: 'desc' }, { rating: 'desc' }],
        take: 24,
      });

      const activePromos = await prisma.promoCode.findMany({
        where: {
          isActive: true,
          expiresAt: { gt: new Date() },
        },
        select: {
          code: true,
          description: true,
          type: true,
          value: true,
          minOrderAmount: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 3,
      });

      return {
        vendors: vendors.map((v) => ({
          ...v,
          bannerUrl: v.coverUrl,
          totalOrders: v._count?.orders ?? 0,
        })),
        promos: activePromos.map((p) => ({
          code: p.code,
          description: p.description,
          discountType: p.type,
          discountValue: p.value,
          minOrderAmount: p.minOrderAmount,
        })),
      };
    });

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
