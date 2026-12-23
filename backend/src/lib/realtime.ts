import { EventEmitter } from 'events';
import { redis, getIsRedisAvailable } from '../config/redis';

export type RealtimeEvent = {
  type: string;
  userId?: string;
  role?: string;
  data?: any;
  at?: string;
};

const CHANNEL = 'berry:realtime';
const bus = new EventEmitter();
bus.setMaxListeners(1000);

let subscriberInitialized = false;

function ensureRedisSubscriber() {
  if (subscriberInitialized) return;
  if (!getIsRedisAvailable() || redis.status !== 'ready') return;

  subscriberInitialized = true;
  try {
    const sub = redis.duplicate({
      lazyConnect: true,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    });

    sub.on('error', () => {
      // Suppress unhandled errors if Redis disconnects
    });

    sub.connect()
      .then(() => sub.subscribe(CHANNEL))
      .then(() => {
        sub.on('message', (channel, raw) => {
          if (channel !== CHANNEL) return;
          try {
            const parsed = JSON.parse(raw) as RealtimeEvent;
            bus.emit('event', parsed);
          } catch {}
        });
      })
      .catch(() => {
        subscriberInitialized = false;
        try {
          sub.disconnect(false);
        } catch {}
      });
  } catch {
    subscriberInitialized = false;
  }
}

export function publishRealtime(event: RealtimeEvent) {
  const payload: RealtimeEvent = {
    ...event,
    at: event.at || new Date().toISOString(),
  };

  if (getIsRedisAvailable() && redis.status === 'ready') {
    ensureRedisSubscriber();
    redis.publish(CHANNEL, JSON.stringify(payload)).catch(() => {
      bus.emit('event', payload);
    });
    return;
  }

  bus.emit('event', payload);
}

export function subscribeRealtime(handler: (event: RealtimeEvent) => void) {
  ensureRedisSubscriber();
  bus.on('event', handler);
  return () => bus.off('event', handler);
}
