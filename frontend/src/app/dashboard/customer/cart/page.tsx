'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  shopId: string;
  shopName: string;
  notes: string;
}

interface CartShop {
  shopId: string;
  shopName: string;
  deliveryFee: number;
  minimumOrder: number;
  items: CartItem[];
}

export default function CartPage() {
  const [cartData, setCartData] = useState<CartShop[]>([
    {
      shopId: '1',
      shopName: 'Yod Abyssinia',
      deliveryFee: 100,
      minimumOrder: 250,
      items: [
        { id: '1', name: 'Doro Wat', price: 250, quantity: 2, shopId: '1', shopName: 'Yod Abyssinia', notes: 'Extra spicy' },
        { id: '2', name: 'Injera', price: 50, quantity: 1, shopId: '1', shopName: 'Yod Abyssinia', notes: '' },
      ],
    },
  ]);

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const updateQuantity = (shopId: string, itemId: string, quantity: number) => {
    setCartData(
      cartData.map((shop) =>
        shop.shopId === shopId
          ? {
              ...shop,
              items: shop.items.map((item) =>
                item.id === itemId ? { ...item, quantity: Math.max(0, quantity) } : item
              ).filter((item) => item.quantity > 0),
            }
          : shop
      ).filter((shop) => shop.items.length > 0)
    );
  };

  const removeItem = (shopId: string, itemId: string) => {
    updateQuantity(shopId, itemId, 0);
  };

  const updateNotes = (shopId: string, itemId: string, notes: string) => {
    setCartData(
      cartData.map((shop) =>
        shop.shopId === shopId
          ? {
              ...shop,
              items: shop.items.map((item) =>
                item.id === itemId ? { ...item, notes } : item
              ),
            }
          : shop
      )
    );
  };

  const applyPromoCode = () => {
    if (promoCode === 'SAVE20') {
      setDiscount(Math.floor(calculateSubtotal() * 0.2));
    } else if (promoCode === 'WELCOME10') {
      setDiscount(Math.floor(calculateSubtotal() * 0.1));
    }
  };

  const calculateSubtotal = () => {
    return cartData.reduce((sum, shop) => {
      const shopSum = shop.items.reduce((itemSum, item) => itemSum + item.price * item.quantity, 0);
      return sum + shopSum;
    }, 0);
  };

  const calculateDeliveryFee = () => {
    return cartData.reduce((sum, shop) => sum + shop.deliveryFee, 0);
  };

  const calculateServiceFee = () => {
    return Math.floor(calculateSubtotal() * 0.05);
  };

  const subtotal = calculateSubtotal();
  const deliveryFee = calculateDeliveryFee();
  const serviceFee = calculateServiceFee();
  const total = subtotal + deliveryFee + serviceFee - discount;

  const minOrderWarning = cartData.some((shop) => subtotal < shop.minimumOrder);
  const freeDeliveryProgress = Math.min((subtotal / 1000) * 100, 100);

  if (cartData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
        <CustomerSidebar />
        <main className="lg:ml-64 px-4 sm:px-6 lg:px-8 py-8">
          <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90 px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your Cart</h1>
          </header>
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-6xl mb-4">🛒</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Your cart is empty</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Add items from your favorite shops</p>
            <Link href="/dashboard/customer/browse" className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg">
              Start Shopping
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your Cart</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{cartData.length} shop(s)</p>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {cartData.map((shop) => (
                <div key={shop.shopId} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{shop.shopName}</h2>
                  <div className="space-y-4">
                    {shop.items.map((item) => (
                      <div key={item.id} className="flex gap-4 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 dark:text-white">{item.name}</h3>
                          <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold">ETB {item.price}</p>
                          {item.notes && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">📝 {item.notes}</p>
                          )}
                          <input
                            type="text"
                            placeholder="Add special notes..."
                            value={item.notes}
                            onChange={(e) => updateNotes(shop.shopId, item.id, e.target.value)}
                            className="mt-2 w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(shop.shopId, item.id, item.quantity - 1)}
                            className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-bold"
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-bold text-slate-900 dark:text-white">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(shop.shopId, item.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-slate-900 dark:text-white">ETB {item.price * item.quantity}</p>
                          <button
                            onClick={() => removeItem(shop.shopId, item.id)}
                            className="text-xs text-red-600 hover:text-red-700 font-semibold mt-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-4">
              {/* Minimum Order Warning */}
              {minOrderWarning && (
                <div className="bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 rounded-xl p-4">
                  <p className="text-sm font-bold text-red-700 dark:text-red-300">⚠️ Minimum Order Not Met</p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">Add ETB {Math.max(...cartData.map((s) => s.minimumOrder - subtotal))} more to proceed</p>
                </div>
              )}

              {/* Free Delivery Progress */}
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">🎉 Free Delivery Progress</p>
                <div className="mt-2 w-full bg-emerald-200 dark:bg-emerald-900 rounded-full h-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full transition-all"
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">Spend ETB {Math.max(0, 1000 - subtotal)} more for free delivery</p>
              </div>

              {/* Promo Code */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                <input
                  type="text"
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                />
                <button
                  onClick={applyPromoCode}
                  className="w-full px-3 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold text-sm rounded-lg"
                >
                  Apply Code
                </button>
                <p className="text-xs text-slate-500">💡 Try: SAVE20, WELCOME10</p>
              </div>

              {/* Order Summary */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span>ETB {subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Delivery Fee</span>
                    <span>ETB {deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Service Fee (5%)</span>
                    <span>ETB {serviceFee}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Discount</span>
                      <span>-ETB {discount}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-bold text-lg text-slate-900 dark:text-white">
                    <span>Total</span>
                    <span>ETB {total}</span>
                  </div>
                </div>

                <Link
                  href="/dashboard/customer/checkout"
                  className="w-full px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center transition-colors disabled:opacity-50"
                  onClick={(e) => {
                    if (minOrderWarning) e.preventDefault();
                  }}
                >
                  Proceed to Checkout →
                </Link>

                <Link
                  href="/dashboard/customer/browse"
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
