/**
 * Mirror of the Prisma enums defined in schema.prisma.
 * These are kept in sync manually and allow the code to compile
 * without requiring `prisma generate` to have been run first.
 */

export enum Role {
  FARMER        = 'FARMER',
  BUYER         = 'BUYER',
  DELIVERY_WORKER = 'DELIVERY_WORKER',
  ADMINISTRATOR = 'ADMINISTRATOR',
  // Backward compatibility aliases
  CUSTOMER      = 'BUYER',      // Maps to BUYER
  COURIER       = 'DELIVERY_WORKER', // Maps to DELIVERY_WORKER
  DISPATCHER    = 'ADMINISTRATOR',   // Maps to ADMINISTRATOR
  ADMIN         = 'ADMINISTRATOR',   // Maps to ADMINISTRATOR
  DRIVER        = 'DELIVERY_WORKER', // Maps to DELIVERY_WORKER
  VENDOR        = 'BUYER',       // Maps to BUYER (for now, vendors are buyers)
  PENDING       = 'PENDING',
}

export enum OrderStatus {
  PENDING           = 'PENDING',
  CONFIRMED         = 'CONFIRMED',
  PREPARING         = 'PREPARING',
  READY_FOR_PICKUP  = 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY  = 'OUT_FOR_DELIVERY',
  DELIVERED         = 'DELIVERED',
  CANCELLED         = 'CANCELLED',
  REFUNDED          = 'REFUNDED',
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
  CBE_BIRR         = 'CBE_BIRR',
  CHAPA            = 'CHAPA',
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  // Backward compatibility
  CBE              = 'CBE_BIRR',
}
