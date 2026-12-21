import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { subscribeRealtime } from '../../lib/realtime';

const router = Router();
router.use(authenticate);

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  (res as any).flushHeaders?.();

  const userId = req.user!.sub;
  const role = String(req.user!.role || '');
  const send = (event: any) => {
    res.write(`event: ${event.type || 'message'}\n`);
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  send({ type: 'connected', userId, at: new Date().toISOString() });
  const heartbeat = setInterval(() => {
    res.write(`event: ping\ndata: {"at":"${new Date().toISOString()}"}\n\n`);
  }, 25000);

  const unsubscribe = subscribeRealtime((event) => {
    if (event.userId && event.userId !== userId) return;
    if (!event.userId && event.role && event.role !== role) return;
    if (!event.userId && !event.role) return; // only scoped events
    send(event);
  });

  req.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
    res.end();
  });
});

export default router;
