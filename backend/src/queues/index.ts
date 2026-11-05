import { Queue } from 'bullmq';
import { redis, getIsRedisAvailable } from '../config/redis';

// Safe proxy queue so importing this file never creates background connection errors if Redis is down
class SafeQueue {
  private queue: Queue | null = null;
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  private getQueue(): Queue | null {
    if (!this.queue && getIsRedisAvailable()) {
      try {
        this.queue = new Queue(this.name, { connection: redis });
        this.queue.on('error', () => {});
      } catch {}
    }
    return this.queue;
  }

  async add(name: string, data: any, opts?: any) {
    const q = this.getQueue();
    if (q) return q.add(name, data, opts);
    return null;
  }

  async waitUntilReady() {
    const q = this.getQueue();
    if (q) return q.waitUntilReady();
    return Promise.resolve();
  }
}

export const smsQueue = new SafeQueue('sms') as unknown as Queue;
export const notificationQueue = new SafeQueue('notifications') as unknown as Queue;
export const payoutQueue = new SafeQueue('payouts') as unknown as Queue;
export const orderExpiryQueue = new SafeQueue('order-expiry') as unknown as Queue;

export async function setupQueues(): Promise<void> {
  if (!getIsRedisAvailable()) {
    console.log('ℹ️ Redis offline — background queues disabled for local development');
    return;
  }

  try {
    await Promise.all([
      smsQueue.waitUntilReady(),
      notificationQueue.waitUntilReady(),
      payoutQueue.waitUntilReady(),
      orderExpiryQueue.waitUntilReady(),
    ]);
    console.log('✅ BullMQ queues initialized');
  } catch (err: any) {
    console.warn('⚠️ BullMQ queues skipped:', err.message);
  }
}
