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
const ORDERS_KEY = "berry_customer_orders";
const PROMO_KEY = "berry_customer_promo";
const ADDRESS_KEY = "delivery_address";
const defaultOrders: CustomerOrder[] = [];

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

export function getCustomerOrders(): CustomerOrder[] {
  if (typeof window === "undefined") return defaultOrders;
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(defaultOrders));
      return defaultOrders;
    }
    return JSON.parse(raw);
  } catch {
    return defaultOrders;
  }
}

export function placeCustomerOrder(input: {
  id?: string;
  status?: CustomerOrder["status"];
  items: CustomerCartItem[];
  total: number;
  deliveryAddress: string;
  paymentMethod: string;
}): CustomerOrder {
  const newOrder: CustomerOrder = {
    id: input.id || `BRY-${Math.floor(1000 + Math.random() * 9000)}`,
    vendor: input.items[0]?.vendor || "Berry Partner Store",
    vendorImage: input.items[0]?.image || "🛍️",
    status: input.status || "confirmed",
    items: input.items.map((i) => `${i.name} x${i.quantity}`),
    itemCount: input.items.reduce((s, i) => s + i.quantity, 0),
    total: input.total,
    date: "Today",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    deliveryAddress: input.deliveryAddress,
    paymentMethod: input.paymentMethod,
    driver: "Assigning nearby driver...",
    eta: 25,
  };

  const existing = getCustomerOrders();
  const updated = [newOrder, ...existing.filter((order) => order.id !== newOrder.id)];
  if (typeof window !== "undefined") {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
    localStorage.setItem(CART_KEY, JSON.stringify([]));
    localStorage.removeItem(PROMO_KEY);
    emitStoreChange();
  }
  return newOrder;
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
