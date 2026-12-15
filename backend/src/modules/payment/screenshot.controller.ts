import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';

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

    // Validate required fields
    if (!orderId || !screenshotUrl || !amount || !paymentMethod) {
      res.status(400).json({ 
        error: 'Missing required fields: orderId, screenshotUrl, amount, paymentMethod' 
      });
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

    // Create screenshot record
    const screenshot = await prisma.paymentScreenshot.create({
      data: {
        orderId,
        paymentId: order.payment.id,
        userId,
        screenshotUrl,
        paymentMethod,
        amount: parseFloat(amount),
        note
      }
    });

    // Update order payment status to PROCESSING (pending admin verification)
    await prisma.payment.update({
      where: { id: order.payment.id },
      data: { status: 'PROCESSING' }
    });

    // Update order status to CONFIRMED (pending verification)
    await prisma.order.update({
      where: { id: orderId },
      data: { 
        status: 'CONFIRMED',
        confirmedAt: new Date()
      }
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

    // Update screenshot verification status
    const updatedScreenshot = await prisma.paymentScreenshot.update({
      where: { id },
      data: {
        isVerified,
        verifiedBy: userId,
        verifiedAt: new Date(),
        rejectionReason: isVerified ? null : rejectionReason
      }
    });

    // If verified, update payment and order status
    if (isVerified) {
      await prisma.payment.update({
        where: { id: screenshot.paymentId },
        data: { 
          status: 'COMPLETED',
          paidAt: new Date()
        }
      });

      await prisma.order.update({
        where: { id: screenshot.orderId },
        data: { status: 'PREPARING' }
      });

      logger.info({ 
        msg: 'Payment screenshot verified',
        screenshotId: id, 
        orderId: screenshot.orderId,
        verifiedBy: userId 
      });
    } else {
      // If rejected, update payment status to FAILED
      await prisma.payment.update({
        where: { id: screenshot.paymentId },
        data: { 
          status: 'FAILED',
          failureReason: rejectionReason || 'Screenshot verification failed'
        }
      });

      await prisma.order.update({
        where: { id: screenshot.orderId },
        data: { status: 'CANCELLED' }
      });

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
      where: { isVerified: false },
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
