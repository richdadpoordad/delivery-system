import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { Role } from '../../types/enums';
import { trackOrder } from './tracking.controller';

const router = Router();

router.get('/orders/:id', authenticate, async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        vendor: { select: { userId: true } },
        driver: { select: { userId: true } },
      },
    });
    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    const userId = req.user!.sub;
    const role = req.user!.role;
    const isAllowed =
      role === Role.ADMIN ||
      order.customerId === userId ||
      order.vendor?.userId === userId ||
      order.driver?.userId === userId;

    if (!isAllowed) {
      throw new AppError(403, 'Not authorized to track this order');
    }

    await trackOrder(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
