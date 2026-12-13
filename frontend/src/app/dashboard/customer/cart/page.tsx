"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import {
  applyPromoCode,
  CustomerCartItem,
  getActivePromo,
  getCustomerCart,
  saveCustomerCart,
} from "@/lib/customer-store";

interface CartItem {
  id: string;
  name: string;
  vendor: string;
  price: number;
  quantity: number;
  image: string;
  specialInstructions?: string;
}

const initialCart: CartItem[] = [
  {
    id: "1",
    name: "Tibs with Injera",
    vendor: "Yod Abyssinia",
    price: 350,
    quantity: 2,
    image: "🍖",
  },
  {
    id: "2",
    name: "Vegetarian Combo",
    vendor: "Yod Abyssinia",
    price: 250,
    quantity: 1,
    image: "🥗",
  },
  {
    id: "3",
    name: "Fresh Mango Juice",
    vendor: "Yod Abyssinia",
    price: 80,
    quantity: 2,
    image: "🥤",
  },
];

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CustomerCartItem[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const sync = () => {
      setCartItems(getCustomerCart());
      const activePromo = getActivePromo();
      if (activePromo) {
        setPromoCode(activePromo.code);
        setDiscount(activePromo.discountPct);
      }
    };
    sync();
    window.addEventListener("berry:customer-store", sync);
    return () => window.removeEventListener("berry:customer-store", sync);
  }, []);

  const updateQuantity = (id: string, change: number) => {
    const updated = cartItems.map((item) =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + change) }
        : item,
    );
    setCartItems(updated);
    saveCustomerCart(updated);
  };

  const removeItem = (id: string) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    saveCustomerCart(updated);
  };

  const applyPromo = () => {
    const res = applyPromoCode(promoCode);
    setDiscount(res.discountPct);
    setPromoMsg({ text: res.message, ok: res.valid });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 40 : 0;
  const discountAmount = subtotal * discount;
  const total = subtotal + deliveryFee - discountAmount;

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      setPromoMsg({ text: "Your cart is empty. Add items before checking out.", ok: false });
      return;
    }
    router.push("/dashboard/customer/checkout");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-6xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">🛒 Shopping Cart</h1>

          {cartItems.length === 0 ? (
            /* Empty Cart */
            <div className="bg-white rounded-3xl p-12 text-center shadow-2xl">
              <p className="text-7xl mb-4">🛒</p>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h3>
              <p className="text-slate-600 mb-6">Add some delicious items to get started!</p>
              <Link
                href="/dashboard/customer/browse"
                className="inline-block px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
              >
                Browse Vendors
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {/* Vendor Header */}
                <div className="bg-white rounded-2xl p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-2xl">
                      🏪
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">Yod Abyssinia</h2>
                      <p className="text-sm text-slate-600">⏱️ 20-30 min • 💵 ETB 100 delivery</p>
                    </div>
                  </div>
                </div>

                {/* Cart Items List */}
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl p-6 shadow-lg">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-4xl shrink-0">
                        {item.image}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 mb-1">{item.name}</h3>
                        <p className="text-sm text-slate-600 mb-3">ETB {item.price} each</p>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center font-bold text-slate-700 transition-colors"
                            >
                              −
                            </button>
                            <span className="w-8 text-center font-bold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center font-bold text-slate-700 transition-colors"
                            >
                              +
                            </button>
                          </div>

                          <span className="font-bold text-indigo-600">
                            ETB {item.price * item.quantity}
                          </span>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="ml-auto px-4 py-2 bg-rose-100 text-rose-600 rounded-lg font-semibold hover:bg-rose-200 transition-colors"
                          >
                            🗑️ Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add More Button */}
                <Link
                  href="/dashboard/customer/browse"
                  className="block w-full text-center py-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-semibold backdrop-blur-sm transition-colors"
                >
                  + Add More Items
                </Link>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl p-6 shadow-2xl sticky top-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h3>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-slate-700">
                      <span>Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                      <span className="font-semibold">ETB {subtotal}</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>Delivery Fee</span>
                      <span className="font-semibold">ETB {deliveryFee}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Discount (50%)</span>
                        <span className="font-semibold">-ETB {discountAmount.toFixed(0)}</span>
                      </div>
                    )}
                    <div className="border-t border-slate-200 pt-3 flex justify-between text-lg font-bold text-slate-900">
                      <span>Total</span>
                      <span className="text-indigo-600">ETB {total.toFixed(0)}</span>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div className="mb-6">
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Have a promo code?
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter code"
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none uppercase"
                      />
                      <button
                        onClick={applyPromo}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={handleCheckout}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                  >
                    Proceed to Checkout
                  </button>

                  {/* Info */}
                  <div className="mt-4 p-3 bg-emerald-50 rounded-lg">
                    <p className="text-xs text-emerald-700 text-center">
                      ✓ Free cancellation within 2 minutes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      </div>
    </div>
  );
}
