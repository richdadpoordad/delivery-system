/**
 * Real-time Event Emitters
 * 
 * These functions are called after database operations to broadcast
 * changes to connected WebSocket clients in real-time.
 */

import { EventEmitter } from 'events';
import { emitToAdmins, emitToUser, emitToOrder, emitToRole } from './websocket';
import { logger } from '../utils/logger';

// Create global event emitter for internal event handling
export const eventEmitter = new EventEmitter();

/**
 * Emit when a new order is created
 */
export function emitOrderCreated(order: any): void {
  try {
    // Notify admins
    emitToAdmins('order:created', {
      orderId: order.id,
      customerId: order.customerId,
      vendorId: order.vendorId,
      status: order.status,
      total: order.total,
    });

    // Notify vendor
    emitToUser(order.vendorId, 'order:new', {
      orderId: order.id,
      status: order.status,
      total: order.total,
    });

    logger.info(`Event emitted: order:created - ${order.id}`);
  } catch (error: any) {
    logger.error(`Failed to emit order:created event: ${error.message}`);
  }
}

/**
 * Emit when order status changes
 */
export function emitOrderStatusChanged(orderId: string, oldStatus: string, newStatus: string, order: any): void {
  try {
    const eventData = {
      orderId,
      oldStatus,
      newStatus,
      timestamp: new Date().toISOString(),
    };

    // Notify admins
    emitToAdmins('order:status:changed', eventData);

    // Notify customer
    if (order.customerId) {
      emitToUser(order.customerId, 'order:status:changed', eventData);
    }

    // Notify vendor
    if (order.vendorId) {
      emitToUser(order.vendorId, 'order:status:changed', eventData);
    }

    // Notify driver if assigned
    if (order.driverId) {
      emitToUser(order.driverId, 'order:status:changed', eventData);
    }

    // Emit to order-specific room
    emitToOrder(orderId, 'status:changed', { newStatus, oldStatus });

    logger.info(`Event emitted: order:status:changed - ${orderId}: ${oldStatus} → ${newStatus}`);
  } catch (error) {
    logger.error(`Failed to emit order:status:changed event:: ${(error as any).message}`);
  }
}

/**
 * Emit when driver is assigned to order
 */
export function emitDriverAssigned(orderId: string, driverId: string, driverName: string): void {
  try {
    const eventData = {
      orderId,
      driverId,
      driverName,
    };

    // Notify admins
    emitToAdmins('order:driver:assigned', eventData);

    // Emit to order room
    emitToOrder(orderId, 'driver:assigned', eventData);

    logger.info(`Event emitted: order:driver:assigned - Order ${orderId} → Driver ${driverId}`);
  } catch (error) {
    logger.error(`Failed to emit driver:assigned event:: ${(error as any).message}`);
  }
}

/**
 * Emit when a new user registers
 */
export function emitUserRegistered(user: any): void {
  try {
    emitToAdmins('user:registered', {
      userId: user.id,
      role: user.role,
      name: user.name || user.fullName,
      phone: user.phone,
    });

    logger.info(`Event emitted: user:registered - ${user.id} (${user.role})`);
  } catch (error) {
    logger.error(`Failed to emit user:registered event:: ${(error as any).message}`);
  }
}

/**
 * Emit when driver comes online/offline
 */
export function emitDriverStatusChanged(driverId: string, isOnline: boolean, location?: { latitude: number; longitude: number }): void {
  try {
    emitToAdmins('driver:status:changed', {
      driverId,
      isOnline,
      location,
    });

    emitToRole('DRIVER', 'driver:status:changed', {
      driverId,
      isOnline,
    });

    logger.info(`Event emitted: driver:status:changed - ${driverId}: ${isOnline ? 'online' : 'offline'}`);
  } catch (error) {
    logger.error(`Failed to emit driver:status:changed event:: ${(error as any).message}`);
  }
}

/**
 * Emit dashboard stats update
 */
export function emitDashboardStatsUpdate(stats: any): void {
  try {
    emitToAdmins('dashboard:stats:updated', stats);
    logger.debug('Event emitted: dashboard:stats:updated');
  } catch (error) {
    logger.error(`Failed to emit dashboard:stats:updated event:: ${(error as any).message}`);
  }
}

/**
 * Emit when vendor application needs approval
 */
export function emitVendorApprovalNeeded(vendorId: string, userId: string): void {
  try {
    emitToAdmins('approval:vendor:pending', {
      vendorId,
      userId,
      type: 'vendor',
    });

    logger.info(`Event emitted: approval:vendor:pending - ${vendorId}`);
  } catch (error) {
    logger.error(`Failed to emit vendor approval event:: ${(error as any).message}`);
  }
}

/**
 * Emit when driver application needs approval
 */
export function emitDriverApprovalNeeded(driverId: string, userId: string): void {
  try {
    emitToAdmins('approval:driver:pending', {
      driverId,
      userId,
      type: 'driver',
    });

    logger.info(`Event emitted: approval:driver:pending - ${driverId}`);
  } catch (error) {
    logger.error(`Failed to emit driver approval event:: ${(error as any).message}`);
  }
}

/**
 * Emit when product needs moderation
 */
export function emitProductModerationNeeded(productId: string, vendorId: string): void {
  try {
    emitToAdmins('approval:product:pending', {
      productId,
      vendorId,
      type: 'product',
    });

    logger.info(`Event emitted: approval:product:pending - ${productId}`);
  } catch (error) {
    logger.error(`Failed to emit product moderation event:: ${(error as any).message}`);
  }
}

/**
 * Emit when payment is received
 */
export function emitPaymentReceived(orderId: string, amount: number, method: string): void {
  try {
    const eventData = {
      orderId,
      amount,
      method,
    };

    // Notify admins
    emitToAdmins('payment:received', eventData);

    // Emit to order room
    emitToOrder(orderId, 'payment:received', eventData);

    logger.info(`Event emitted: payment:received - Order ${orderId}: ${amount} ETB`);
  } catch (error) {
    logger.error(`Failed to emit payment:received event:: ${(error as any).message}`);
  }
}

/**
 * Emit notification to specific user
 */
export function emitNotification(userId: string, notification: any): void {
  try {
    emitToUser(userId, 'notification:new', notification);
    logger.debug(`Event emitted: notification:new - User ${userId}`);
  } catch (error) {
    logger.error(`Failed to emit notification event:: ${(error as any).message}`);
  }
}

/**
 * Emit when payout request is created
 */
export function emitPayoutRequested(payoutId: string, recipientId: string, amount: number): void {
  try {
    emitToAdmins('payout:requested', {
      payoutId,
      recipientId,
      amount,
    });

    logger.info(`Event emitted: payout:requested - ${payoutId}: ${amount} ETB`);
  } catch (error) {
    logger.error(`Failed to emit payout:requested event:: ${(error as any).message}`);
  }
}

/**
 * Emit when support ticket is created
 */
export function emitTicketCreated(ticketId: string, userId: string, category: string, priority: number): void {
  try {
    emitToAdmins('ticket:created', {
      ticketId,
      userId,
      category,
      priority,
    });

    logger.info(`Event emitted: ticket:created - ${ticketId} (Priority: ${priority})`);
  } catch (error) {
    logger.error(`Failed to emit ticket:created event:: ${(error as any).message}`);
  }
}

