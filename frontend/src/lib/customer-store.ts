"use client";

export interface CustomerCartItem {
  id: string;
  name: string;
  vendor: string;
  price: number;
  quantity: number;
  image: string;
  specialInstructions?: string;
  /** Real catalog IDs — present when item came from the live backend catalog */
  productId?: string;
  vendorId?: string;
}

export interface CustomerOrder {
  id: string;
  vendor: string;
  vendorImage: string;
  status: "pending" | "confirmed" | "preparing" | "delivering" | "delivered" | "cancelled" | "unknown";
  items: string[];
  itemCount: number;
  total: number;
  date: string;
  time: string;
  deliveryAddress: string;
  paymentMethod?: string;
  driver?: string;
  eta?: number;
}

const CART_KEY = "berry_customer_cart";
const ADDRESS_KEY = "delivery_address";

function emitStoreChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("berry:customer-store"));
  }
}

export function getCustomerCart(): CustomerCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as CustomerCartItem[] : [];
  } catch {
    return [];
  }
}

export function saveCustomerCart(items: CustomerCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  emitStoreChange();
}

export function addToCustomerCart(item: Omit<CustomerCartItem, "quantity">, qty = 1) {
  const cart = getCustomerCart();
  const idx = cart.findIndex((c) => c.id === item.id || (c.name === item.name && c.vendor === item.vendor));
  if (idx >= 0) {
    cart[idx] = { ...cart[idx], quantity: cart[idx].quantity + qty };
  } else {
    cart.push({ ...item, quantity: qty });
  }
  saveCustomerCart(cart);
}

export function getCustomerCartCount(): number {
  return getCustomerCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function getActiveDeliveryAddress(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(ADDRESS_KEY) || "";
}

export function setActiveDeliveryAddress(address: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADDRESS_KEY, address);
  emitStoreChange();
}
