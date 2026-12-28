// ──────────────────────────────────────────────────────────────
// Shared TypeScript interfaces for Smart Delivery System frontend
// ──────────────────────────────────────────────────────────────

export type Role = 'CUSTOMER' | 'VENDOR' | 'DRIVER' | 'ADMIN' | 'ADMINISTRATOR' | 'COURIER' | 'DELIVERY_WORKER' | 'DISPATCHER' | 'PENDING';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'TELEBIRR' | 'CBE' | 'CHAPA' | 'STRIPE' | 'CASH_ON_DELIVERY';

export interface User {
  id: string;
  phone?: string;
  name?: string;
  fullName?: string;
  email?: string;
  avatarUrl?: string;
  avatar?: string;
  role?: Role;
  createdAt?: string;
  address?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  vehicleModel?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
}

export interface Product {
  id: string;
  vendorId?: string;
  categoryId?: string;
  name: string;
  description?: string | null;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string | null;
  isAvailable: boolean;
  vendor?: { storeName: string; logoUrl?: string };
  category?: Category;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface Payment {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: string;
  transactionRef?: string;
  paidAt?: string;
}

export interface Order {
  id: string;
  idempotencyKey: string;
  customerId: string;
  vendorId: string;
  driverId?: string;
  status: OrderStatus;
  totalAmount: number;
  deliveryFee: number;
  deliveryAddress: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  items: OrderItem[];
  payment?: Payment;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
