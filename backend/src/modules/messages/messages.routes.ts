import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import * as Messages from './messages.service';

const router = Router();

router.use(authenticate);

router.post('/presence/heartbeat', async (req, res, next) => {
  try {
    Messages.markUserPresence(req.user!.sub);
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.get('/presence/online', async (req, res, next) => {
  try {
    const data = await Messages.listOnlineUsers(req.user!.sub);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

router.get('/unread-count', async (req, res, next) => {
  try {
    const count = await Messages.getUnreadCount(req.user!.sub, req.user!.role);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
});

router.get('/users', async (req, res, next) => {
  try {
    const q = String(req.query.q || '');
    const data = await Messages.searchUsersForMessaging(q, req.user!.sub, req.user!.role);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/conversations/direct', async (req, res, next) => {
  try {
    const data = await Messages.openDirectConversation(String(req.body?.targetUserId || ''), req.user!.sub, req.user!.role);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/conversations', async (req, res, next) => {
  try {
    const data = await Messages.listConversations(req.user!.sub, req.user!.role);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/support', async (req, res, next) => {
  try {
    const data = await Messages.openSupportConversation(
      req.user!.sub,
      req.user!.role,
      req.body?.subject,
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/orders/:orderId', async (req, res, next) => {
  try {
    const data = await Messages.openOrderConversation(
      req.params.orderId,
      req.user!.sub,
      req.user!.role,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/conversations/:id', async (req, res, next) => {
  try {
    const data = await Messages.getConversation(req.params.id, req.user!.sub, req.user!.role);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/conversations/:id/messages', async (req, res, next) => {
  try {
    const data = await Messages.sendMessage(
      req.params.id,
      req.user!.sub,
      req.user!.role,
      String(req.body?.body || ''),
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
