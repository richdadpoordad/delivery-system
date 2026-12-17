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
  status: "pending" | "confirmed" | "preparing" | "delivering" | "delivered" | "cancelled";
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
const ADDRESS_KEY = "delivery_address";
const PROMO_KEY = "berry_active_promo";

const defaultCart: CustomerCartItem[] = [
  {
    id: "c-1",
    name: "Double Berry Burger",
    vendor: "Berry Burger & Cafe",
    price: 380,
    quantity: 1,
    image: "🍔",
  },
  {
    id: "c-2",
    name: "Iced Vanilla Latte",
    vendor: "Kaldi's Coffee",
    price: 140,
    quantity: 1,
    image: "☕",
  },
];

const defaultOrders: CustomerOrder[] = [
  {
    id: "BRY-8924",
    vendor: "Berry Burger & Cafe",
    vendorImage: "🍔",
    status: "delivering",
    items: ["Double Berry Burger", "Iced Vanilla Latte"],
    itemCount: 2,
    total: 560,
    date: "Today",
    time: "Just now",
    deliveryAddress: "Bole Medhanialem, Apt 4B",
    driver: "Yonas M.",
    eta: 14,
  },
  {
    id: "BRY-8810",
    vendor: "Habesha Traditional Kitchen",
    vendorImage: "🍲",
    status: "delivered",
    items: ["Special Tibs Combo", "Fresh Mango Juice"],
    itemCount: 2,
    total: 570,
    date: "Yesterday",
    time: "2:15 PM",
    deliveryAddress: "Bole Medhanialem, Apt 4B",
    driver: "Biruk T.",
  },
];

function emitStoreChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("berry:customer-store"));
  }
}

export function getCustomerCart(): CustomerCartItem[] {
  if (typeof window === "undefined") return defaultCart;
  try {
    // Import landing-page preview cart if user came from landing modal
    const previewRaw = localStorage.getItem("berry_preview_cart");
    if (previewRaw) {
      const preview = JSON.parse(previewRaw) as Array<{
        item: { id: string; name: string; price: number };
        shopName: string;
        qty: number;
      }>;
      if (Array.isArray(preview) && preview.length > 0) {
        const imported: CustomerCartItem[] = preview.map((p) => ({
          id: p.item.id,
          name: p.item.name,
          vendor: p.shopName,
          price: p.item.price,
          quantity: p.qty,
          image: "🍽️",
        }));
        localStorage.setItem(CART_KEY, JSON.stringify(imported));
        localStorage.removeItem("berry_preview_cart");
        return imported;
      }
    }

    const raw = localStorage.getItem(CART_KEY);
    if (!raw) {
      localStorage.setItem(CART_KEY, JSON.stringify(defaultCart));
      return defaultCart;
    }
    return JSON.parse(raw);
  } catch {
    return defaultCart;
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
  if (typeof window === "undefined") return "Bole Medhanialem, Apt 4B";
  return localStorage.getItem(ADDRESS_KEY) || "Bole Medhanialem, Apt 4B";
}

export function setActiveDeliveryAddress(address: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADDRESS_KEY, address);
  emitStoreChange();
}

export function getActivePromo(): { code: string; discountPct: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROMO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function applyPromoCode(code: string): { valid: boolean; discountPct: number; message: string } {
  const clean = code.trim().toUpperCase();
  const promos: Record<string, number> = {
    BERRY25: 0.25,
    BERRY20: 0.2,
    WELCOME50: 0.5,
  };
  const pct = promos[clean];
  if (!pct) {
    return { valid: false, discountPct: 0, message: "Invalid promo code. Try BERRY25, BERRY20, or WELCOME50." };
  }
  if (typeof window !== "undefined") {
    localStorage.setItem(PROMO_KEY, JSON.stringify({ code: clean, discountPct: pct }));
    emitStoreChange();
  }
  return { valid: true, discountPct: pct, message: `Promo ${clean} applied (${Math.round(pct * 100)}% off)!` };
}
