import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';
import { AppError } from '../../middlewares/errorHandler';
import { OrderStatus, PaymentStatus } from '../../types/enums';

/**
 * Upload payment screenshot
 * POST /api/payment/screenshot/upload
 */
export async function uploadPaymentScreenshot(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req.user as any)?.sub;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { orderId, screenshotUrl, amount, paymentMethod, note } = req.body;

    if (
      typeof orderId !== 'string' ||
      typeof screenshotUrl !== 'string' ||
      typeof paymentMethod !== 'string' ||
      amount === undefined ||
      amount === null
    ) {
      res.status(400).json({ 
        error: 'Missing required fields: orderId, screenshotUrl, amount, paymentMethod' 
      });
      return;
    }

    const submittedAmount = Number(amount);
    if (!Number.isFinite(submittedAmount) || submittedAmount <= 0) {
      res.status(400).json({ error: 'Payment amount must be a positive number' });
      return;
    }

    // Verify order exists and belongs to user
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true }
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.customerId !== userId) {
      res.status(403).json({ error: 'Not authorized to upload screenshot for this order' });
      return;
    }

    if (!order.payment) {
      res.status(400).json({ error: 'No payment record found for this order' });
      return;
    }
    if (order.payment.method !== 'TELEBIRR' && order.payment.method !== 'CBE_BIRR') {
      res.status(400).json({ error: 'Payment screenshots are only accepted for Telebirr or CBE Birr orders' });
      return;
    }
    if (order.payment.method !== paymentMethod) {
      res.status(400).json({ error: 'Payment method does not match the order' });
      return;
    }
    if (Math.abs(order.payment.amount - submittedAmount) > 0.01) {
      res.status(400).json({ error: 'Payment amount does not match the order total' });
      return;
    }
    if (order.status !== OrderStatus.PENDING || (
      order.payment.status !== PaymentStatus.PENDING &&
      order.payment.status !== PaymentStatus.FAILED
    )) {
      res.status(409).json({ error: 'This order is not awaiting payment proof' });
      return;
    }

    const screenshot = await prisma.$transaction(async (tx) => {
      const orderUpdated = await tx.order.updateMany({
        where: {
          id: orderId,
          customerId: userId,
          status: OrderStatus.PENDING,
          paymentStatus: { in: [PaymentStatus.PENDING, PaymentStatus.FAILED] },
        },
        data: { paymentStatus: PaymentStatus.PROCESSING },
      });
      if (orderUpdated.count !== 1) {
        throw new AppError(409, 'This order is not awaiting payment proof');
      }

      const paymentUpdated = await tx.payment.updateMany({
        where: {
          id: order.payment!.id,
          status: { in: [PaymentStatus.PENDING, PaymentStatus.FAILED] },
        },
        data: { status: PaymentStatus.PROCESSING },
      });
      if (paymentUpdated.count !== 1) {
        throw new AppError(409, 'This payment is already being processed');
      }

      const createdScreenshot = await tx.paymentScreenshot.create({
        data: {
          orderId,
          paymentId: order.payment!.id,
          userId,
          screenshotUrl,
          paymentMethod: order.payment!.method,
          amount: submittedAmount,
          note
        }
      });

      return createdScreenshot;
    });

    logger.info({ 
      msg: 'Payment screenshot uploaded',
      orderId, 
      screenshotId: screenshot.id,
      userId 
    });

    res.status(201).json({
      success: true,
      screenshot: {
        id: screenshot.id,
        screenshotUrl: screenshot.screenshotUrl,
        isVerified: screenshot.isVerified,
        createdAt: screenshot.createdAt
      }
    });
  } catch (error) {
    logger.error({ msg: 'Error uploading payment screenshot', err: error });
    next(error);
  }
}

/**
 * Get payment screenshots for an order
 * GET /api/payment/screenshot/:orderId
 */
export async function getOrderScreenshots(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req.user as any)?.sub;
    const { orderId } = req.params;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Verify order belongs to user or user is admin
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'ADMINISTRATOR';

    if (order.customerId !== userId && !isAdmin) {
      res.status(403).json({ error: 'Not authorized to view screenshots for this order' });
      return;
    }

    const screenshots = await prisma.paymentScreenshot.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ screenshots });
  } catch (error) {
    logger.error({ msg: 'Error fetching payment screenshots', err: error });
    next(error);
  }
}

/**
 * Verify payment screenshot (Admin only)
 * POST /api/admin/payment-screenshots/:id/verify
 */
export async function verifyPaymentScreenshot(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req.user as any)?.sub;
    const { id } = req.params;
    const { isVerified, rejectionReason } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'ADMINISTRATOR';

    if (!isAdmin) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    // Get screenshot
    const screenshot = await prisma.paymentScreenshot.findUnique({
      where: { id },
      include: {
        payment: {
          include: {
            order: true
          }
        }
      }
    });

    if (!screenshot) {
      res.status(404).json({ error: 'Screenshot not found' });
      return;
    }

    if (typeof isVerified !== 'boolean') {
      res.status(400).json({ error: 'isVerified must be a boolean' });
      return;
    }
    if (!isVerified && (typeof rejectionReason !== 'string' || !rejectionReason.trim())) {
      res.status(400).json({ error: 'A rejection reason is required' });
      return;
    }

    const updatedScreenshot = await prisma.$transaction(async (tx) => {
      const claimed = await tx.paymentScreenshot.updateMany({
        where: { id, verifiedAt: null },
        data: {
          isVerified,
          verifiedBy: userId,
          verifiedAt: new Date(),
          rejectionReason: isVerified ? null : rejectionReason.trim()
        }
      });
      if (claimed.count !== 1) {
        throw new AppError(409, 'This payment screenshot has already been reviewed');
      }

      const currentPayment = await tx.payment.findUnique({
        where: { id: screenshot.paymentId }
      });
      if (!currentPayment || currentPayment.status !== PaymentStatus.PROCESSING) {
        throw new AppError(409, 'The order is no longer awaiting payment verification');
      }

      if (isVerified) {
        const order = await tx.order.findUnique({ where: { id: screenshot.orderId } });
        if (!order || order.status !== OrderStatus.PENDING) {
          throw new AppError(409, 'The order is no longer awaiting payment verification');
        }

        await tx.payment.update({
          where: { id: screenshot.paymentId },
          data: {
            status: PaymentStatus.COMPLETED,
            paidAt: new Date(),
            failureReason: null,
          }
        });
        await tx.order.update({
          where: { id: screenshot.orderId },
          data: {
            status: OrderStatus.CONFIRMED,
            paymentStatus: PaymentStatus.COMPLETED,
            confirmedAt: new Date(),
          }
        });
        const orderItems = await tx.orderItem.findMany({
          where: { orderId: screenshot.orderId },
          select: { productId: true, qty: true }
        });
        for (const item of orderItems) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stock: true, reservedStock: true }
          });
          if (
            !product ||
            ((product.stock > 0 || product.reservedStock > 0) && product.reservedStock < item.qty) ||
            (product.stock > 0 && product.stock < item.qty)
          ) {
            throw new AppError(409, 'Reserved inventory is no longer available for this order');
          }
          await tx.product.update({
            where: { id: item.productId },
            data: {
              ...(product.reservedStock > 0 ? { reservedStock: { decrement: item.qty } } : {}),
              ...(product.stock > 0 ? { stock: { decrement: item.qty } } : {}),
              orderCount: { increment: 1 },
            }
          });
        }
        await tx.orderStatusHistory.create({
          data: {
            orderId: screenshot.orderId,
            fromStatus: OrderStatus.PENDING,
            toStatus: OrderStatus.CONFIRMED,
            changedBy: userId,
            reason: 'Payment screenshot verified',
          }
        });
      } else {
        await tx.payment.update({
          where: { id: screenshot.paymentId },
          data: {
            status: PaymentStatus.FAILED,
            failureReason: rejectionReason.trim(),
          }
        });
        await tx.order.update({
          where: { id: screenshot.orderId },
          data: { paymentStatus: PaymentStatus.PENDING }
        });
      }

      return tx.paymentScreenshot.findUniqueOrThrow({ where: { id } });
    });

    if (isVerified) {
      logger.info({ 
        msg: 'Payment screenshot verified',
        screenshotId: id, 
        orderId: screenshot.orderId,
        verifiedBy: userId 
      });
    } else {
      logger.warn({ 
        msg: 'Payment screenshot rejected',
        screenshotId: id, 
        orderId: screenshot.orderId,
        reason: rejectionReason,
        rejectedBy: userId 
      });
    }

    res.json({
      success: true,
      screenshot: updatedScreenshot
    });
  } catch (error) {
    logger.error({ msg: 'Error verifying payment screenshot', err: error });
    next(error);
  }
}

/**
 * Get all pending payment screenshots (Admin only)
 * GET /api/admin/payment-screenshots/pending
 */
export async function getPendingScreenshots(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req.user as any)?.sub;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'ADMINISTRATOR';

    if (!isAdmin) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const screenshots = await prisma.paymentScreenshot.findMany({
      where: { verifiedAt: null },
      include: {
        payment: {
          include: {
            order: {
              include: {
                customer: {
                  select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json({ screenshots });
  } catch (error) {
    logger.error({ msg: 'Error fetching pending screenshots', err: error });
    next(error);
  }
}
