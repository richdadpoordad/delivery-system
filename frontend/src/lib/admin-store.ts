/**
 * In-memory stores for admin-only features (orders, courier fleet, audit logs)
 * that don't yet have backend API equivalents.
 * This replaces the Prisma-based db.ts for admin dashboard data.
 */

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  vendorName: string;
  items: string;
  totalEtb: number;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'Telebirr' | 'CBE Birr' | 'Cash on Delivery' | 'Card';
  courierId?: string;
  courierName?: string;
  courierPhone?: string;
  estimatedDeliveryMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourierFleetRecord {
  id: string;
  userId: string;
  name: string;
  phone: string;
  vehicleType: 'Motorcycle' | 'Bicycle' | 'Electric Scooter' | 'Van';
  licensePlate?: string;
  status: 'ONLINE' | 'ON_DELIVERY' | 'IDLE' | 'OFFLINE';
  currentZone: string;
  rating: number;
  completedToday: number;
  activeOrderId?: string;
}

export interface AuditLogRecord {
  id: string;
  adminName: string;
  action: string;
  targetType: 'USER' | 'ORDER' | 'FLEET' | 'SYSTEM';
  targetId: string;
  details: string;
  ipAddress?: string;
  createdAt: Date;
}

// ── In-memory stores (persisted across hot reloads via globalThis) ────────────

export const orders: Map<string, OrderRecord> =
  (globalThis as any).__adminOrders || new Map<string, OrderRecord>();
(globalThis as any).__adminOrders = orders;

export const courierFleet: Map<string, CourierFleetRecord> =
  (globalThis as any).__adminCouriers || new Map<string, CourierFleetRecord>();
(globalThis as any).__adminCouriers = courierFleet;

export const auditLogs: AuditLogRecord[] =
  (globalThis as any).__adminAuditLogs || [];
(globalThis as any).__adminAuditLogs = auditLogs;

// ── Seed defaults ─────────────────────────────────────────────────────────────

function seedDefaults() {
  if (orders.size === 0) {
    const defaultOrders: OrderRecord[] = [
      {
        id: 'ord-101',
        orderNumber: 'BRY-9401',
        customerName: 'Selam Tesfaye',
        customerPhone: '+251911000001',
        customerEmail: 'selam@test.com',
        deliveryAddress: 'Bole Medhanealem, Atlas, House 412',
        vendorName: 'Habesha Kitchen & Grill',
        items: '2x Special Doro Wat, 1x Injera Basket, 2x Fresh Lemonade',
        totalEtb: 1450,
        status: 'OUT_FOR_DELIVERY',
        paymentMethod: 'Telebirr',
        courierId: 'usr-cour-1',
        courierName: 'Biruk Alemu',
        courierPhone: '+251911000002',
        estimatedDeliveryMinutes: 12,
        createdAt: new Date(Date.now() - 35 * 60000),
        updatedAt: new Date(Date.now() - 10 * 60000),
      },
    ];
    defaultOrders.forEach((o) => orders.set(o.id, o));
  }

  if (courierFleet.size === 0) {
    const defaultFleet: CourierFleetRecord[] = [
      {
        id: 'fleet-1',
        userId: 'usr-cour-1',
        name: 'Biruk Alemu',
        phone: '+251911000002',
        vehicleType: 'Motorcycle',
        licensePlate: 'ET-3-84920-AA',
        status: 'ON_DELIVERY',
        currentZone: 'Bole / Atlas',
        rating: 4.95,
        completedToday: 9,
        activeOrderId: 'ord-101',
      },
    ];
    defaultFleet.forEach((f) => courierFleet.set(f.id, f));
  }
}

seedDefaults();

// ── Helper functions ──────────────────────────────────────────────────────────

export function addAuditLog(data: Omit<AuditLogRecord, 'id' | 'createdAt'>): AuditLogRecord {
  const log: AuditLogRecord = {
    ...data,
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date(),
  };
  auditLogs.push(log);
  return log;
}

