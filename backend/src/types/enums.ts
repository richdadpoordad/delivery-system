/**
 * Mirror of the Prisma enums defined in schema.prisma.
 * These are kept in sync manually and allow the code to compile
 * without requiring `prisma generate` to have been run first.
 */

export enum Role {
  PENDING    = 'PENDING',
  CUSTOMER   = 'CUSTOMER',
  COURIER    = 'COURIER',
  DISPATCHER = 'DISPATCHER',
  ADMIN      = 'ADMIN',
  DRIVER     = 'DRIVER',
  VENDOR     = 'VENDOR',
}

export enum OrderStatus {
  PENDING          = 'PENDING',
  CONFIRMED        = 'CONFIRMED',
  PREPARING        = 'PREPARING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED        = 'DELIVERED',
  CANCELLED        = 'CANCELLED',
  REFUNDED         = 'REFUNDED',
}

export enum PaymentStatus {
  PENDING    = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED  = 'COMPLETED',
  FAILED     = 'FAILED',
  REFUNDED   = 'REFUNDED',
}

export enum PaymentMethod {
  TELEBIRR         = 'TELEBIRR',
  CBE              = 'CBE',
  CHAPA            = 'CHAPA',
  STRIPE           = 'STRIPE',
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
}
