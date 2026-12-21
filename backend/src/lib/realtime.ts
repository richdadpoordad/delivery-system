import { EventEmitter } from 'events';

export type RealtimeEvent = {
  type: string;
  userId?: string;
  role?: string;
  data?: any;
  at?: string;
};

const bus = new EventEmitter();
bus.setMaxListeners(1000);

export function publishRealtime(event: RealtimeEvent) {
  bus.emit('event', { ...event, at: event.at || new Date().toISOString() });
}

export function subscribeRealtime(handler: (event: RealtimeEvent) => void) {
  bus.on('event', handler);
  return () => bus.off('event', handler);
}
