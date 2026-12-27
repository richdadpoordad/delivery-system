/**
 * WebSocket Real-time Server
 * 
 * Provides live updates for:
 * - Order status changes
 * - Driver location updates
 * - New user registrations
 * - Pending approvals
 * - Dashboard stats
 */

import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { subscribeRealtime } from './realtime';

export interface AuthSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let io: SocketIOServer | null = null;
let realtimeBridgeUnsubscribe: (() => void) | null = null;

/**
 * Initialize WebSocket server
 */
export function initializeWebSocket(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: Array.from(
        new Set(
          [
            'http://localhost:3001',
            env.FRONTEND_URL,
            ...env.ALLOWED_ORIGINS,
            'https://berry-delivery.vercel.app',
          ].filter(Boolean) as string[],
        ),
      ),
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // Authentication middleware
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

    if (!token) {
      logger.warn('WebSocket connection attempt without token');
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      socket.userId = decoded.sub;
      socket.userRole = decoded.role;
      logger.info(`WebSocket authenticated: ${socket.userId} (${socket.userRole})`);
      next();
    } catch (error) {
      logger.error(`WebSocket authentication failed:: ${(error as any).message}`);
      next(new Error('Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket: AuthSocket) => {
    logger.info(`WebSocket connected: ${socket.userId} (${socket.userRole})`);

    // Join role-specific rooms
    if (socket.userRole) {
      socket.join(`role:${socket.userRole}`);
    }

    // Join user-specific room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Admin-specific room for dashboard updates
    if (socket.userRole === 'ADMIN' || socket.userRole === 'ADMINISTRATOR') {
      socket.join('admin:dashboard');
      
      // Send initial connection confirmation
      socket.emit('connected', {
        message: 'Real-time connection established',
        timestamp: new Date().toISOString(),
      });
    }

    // Driver location updates
    socket.on('driver:location', (data: { latitude: number; longitude: number; orderId?: string }) => {
      if (socket.userRole === 'DRIVER' && socket.userId) {
        // Broadcast to admin dashboard
        io?.to('admin:dashboard').emit('driver:location:updated', {
          driverId: socket.userId,
          ...data,
          timestamp: new Date().toISOString(),
        });

        // If order-specific, also emit to customer
        if (data.orderId) {
          io?.to(`order:${data.orderId}`).emit('delivery:location:updated', {
            latitude: data.latitude,
            longitude: data.longitude,
            timestamp: new Date().toISOString(),
          });
        }
      }
    });

    // Heartbeat for connection monitoring
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date().toISOString() });
    });

    // Disconnection
    socket.on('disconnect', (reason) => {
      logger.info(`WebSocket disconnected: ${socket.userId} - Reason: ${reason}`);
    });
  });

  if (!realtimeBridgeUnsubscribe) {
    realtimeBridgeUnsubscribe = subscribeRealtime((event) => {
      if (!io) return;
      const payload = event.data ?? event;
      if (event.userId) {
        io.to(`user:${event.userId}`).emit(event.type, payload);
        return;
      }
      if (event.role === 'ADMIN' || event.role === 'ADMINISTRATOR') {
        io.to('admin:dashboard').emit(event.type, payload);
        return;
      }
      if (event.role) {
        io.to(`role:${event.role}`).emit(event.type, payload);
      }
    });
  }

  logger.info('WebSocket server initialized');
  return io;
}

/**
 * Get WebSocket server instance
 */
export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('WebSocket server not initialized. Call initializeWebSocket first.');
  }
  return io;
}

/**
 * Emit event to all admins
 */
export function emitToAdmins(event: string, data: any): void {
  if (!io) {
    logger.warn('WebSocket not initialized, cannot emit to admins');
    return;
  }

  io.to('admin:dashboard').emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(`Emitted to admins: ${event}`, data);
}

/**
 * Emit event to specific user
 */
export function emitToUser(userId: string, event: string, data: any): void {
  if (!io) {
    logger.warn('WebSocket not initialized, cannot emit to user');
    return;
  }

  io.to(`user:${userId}`).emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(`Emitted to user ${userId}: ${event}`);
}

/**
 * Emit event to specific order room (customer + driver)
 */
export function emitToOrder(orderId: string, event: string, data: any): void {
  if (!io) {
    logger.warn('WebSocket not initialized, cannot emit to order');
    return;
  }

  io.to(`order:${orderId}`).emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(`Emitted to order ${orderId}: ${event}`);
}

/**
 * Emit event to all users with specific role
 */
export function emitToRole(role: string, event: string, data: any): void {
  if (!io) {
    logger.warn('WebSocket not initialized, cannot emit to role');
    return;
  }

  io.to(`role:${role}`).emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(`Emitted to role ${role}: ${event}`);
}

/**
 * Broadcast event to everyone
 */
export function broadcastEvent(event: string, data: any): void {
  if (!io) {
    logger.warn('WebSocket not initialized, cannot broadcast');
    return;
  }

  io.emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(`Broadcasted: ${event}`);
}

/**
 * Get real-time connection stats
 */
export function getConnectionStats(): { total: number; admins: number } {
  if (!io) {
    return { total: 0, admins: 0 };
  }

  const adminRoom = io.sockets.adapter.rooms.get('admin:dashboard');
  
  return {
    total: io.sockets.sockets.size,
    admins: adminRoom ? adminRoom.size : 0,
  };
}

