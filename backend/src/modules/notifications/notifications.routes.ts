import { Router } from 'express';
import { prisma } from '../../config/database';
import { authenticate } from '../../middlewares/authenticate';
import { AppError } from '../../middlewares/errorHandler';

const router = Router();
router.use(authenticate);

router.get('/unread-count', async (req, res, next) => {
  try {
    const count = await prisma.notification.count({ where: { userId: req.user!.sub, isRead: false } });
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({
      success: true,
      data: notifications.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        data: n.data,
        read: n.isRead,
        createdAt: n.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const item = await prisma.notification.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
    });
    if (!item) throw new AppError(404, 'Notification not found');
    const updated = await prisma.notification.update({
      where: { id: item.id },
      data: { isRead: true, readAt: new Date() },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
