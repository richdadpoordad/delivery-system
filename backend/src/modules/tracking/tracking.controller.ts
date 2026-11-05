import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';

export async function trackOrder(req: Request, res: Response) {
  const { id } = req.params;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const channel = `order:${id}`;
  const subscriber = redis.duplicate();
  await subscriber.subscribe(channel);

  // Send initial order state
  const order = await prisma.order.findUnique({
    where: { id },
    include: { driver: true, tracking: { orderBy: { recordedAt: 'desc' }, take: 1 } },
  });

  res.write(`data: ${JSON.stringify({ type: 'INITIAL', order })}\n\n`);

  const messageHandler = (message: string) => {
    res.write(`data: ${message}\n\n`);
  };

  subscriber.on('message', (chan: string, msg: string) => {
    if (chan === channel) messageHandler(msg);
  });

  req.on('close', async () => {
    await subscriber.unsubscribe(channel);
    subscriber.quit();
  });
}
