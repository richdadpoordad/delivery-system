"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import {
  addToCustomerCart,
  CustomerOrder,
  getCustomerOrders,
} from "@/lib/customer-store";

const quickCategories = [
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "pizza", label: "Pizza", icon: "🍕" },
  { id: "ethiopian", label: "Ethiopian & Habesha", icon: "🥘" },
  { id: "coffee", label: "Coffee & Cafe", icon: "☕" },
  { id: "bakery", label: "Bakery", icon: "🥐" },
  { id: "desserts", label: "Desserts", icon: "🍰" },
  { id: "grocery", label: "Grocery", icon: "🛒" },
  { id: "pharmacy", label: "Pharmacy", icon: "💊" },
];

const nearbyShops = [
  {
    id: "1",
    name: "Berry Burger & Cafe",
    category: "Burgers",
    rating: 4.8,
    distance: "2.1 km",
    time: "15-25 min",
    freeDelivery: true,
    icon: "🍔",
  },
  {
    id: "2",
    name: "Habesha Traditional Kitchen",
    category: "Ethiopian & Habesha",
    rating: 4.7,
    distance: "1.4 km",
    time: "20-30 min",
    freeDelivery: false,
    icon: "🥘",
  },
  {
    id: "3",
    name: "Kaldi's Coffee",
    category: "Coffee & Cafe",
    rating: 4.9,
    distance: "0.8 km",
    time: "10-15 min",
    freeDelivery: false,
    icon: "☕",
  },
  {
    id: "4",
    name: "Bella Pasta & Pizza",
    category: "Pizza",
    rating: 4.6,
    distance: "2.5 km",
    time: "25-35 min",
    freeDelivery: false,
    icon: "🍕",
  },
];

const quickReorders = [
  { id: "r1", name: "Double Berry Burger", shop: "Berry Burger & Cafe", price: 380, icon: "🍔" },
  { id: "r2", name: "Special Tibs Combo", shop: "Habesha Kitchen", price: 490, icon: "🥘" },
  { id: "r3", name: "Iced Vanilla Latte", shop: "Kaldi's Coffee", price: 140, icon: "🧋" },
];

export default function CustomerDashboardHome() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [reorderedId, setReorderedId] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    const sync = () => {
      const all = getCustomerOrders();
      const active =
        all.find((o) => ["pending", "confirmed", "preparing", "delivering"].includes(o.status)) ||
        all[0] ||
        null;
      setActiveOrder(active);
    };
    sync();
    window.addEventListener("berry:customer-store", sync);
    return () => window.removeEventListener("berry:customer-store", sync);
  }, []);

  const filteredShops = nearbyShops.filter((shop) => {
    const matchesSearch =
      !searchQuery ||
      shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      !selectedCategory || shop.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleReorder = (item: (typeof quickReorders)[number]) => {
    addToCustomerCart({
      id: item.id,
      name: item.name,
      vendor: item.shop,
      price: item.price,
      image: item.icon,
    });
    setReorderedId(item.id);
    setTimeout(() => setReorderedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader searchValue={searchQuery} onSearchChange={setSearchQuery} />

        {/* Main Scrollable Content */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Page Title */}
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Customer Home
          </h1>

          {/* Active Order Live Progress Tracker */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-900">
                <span className="text-[#7a1c44] text-base">🚚</span>
                <span>
                  Active Order #{activeOrder?.id || "BRY-8924"}:{" "}
                  <span className="font-semibold text-slate-700">
                    {activeOrder?.status === "confirmed"
                      ? `Confirmed • Preparing at ${activeOrder.vendor}`
                      : activeOrder?.status === "delivered"
                        ? `Delivered from ${activeOrder.vendor}`
                        : `On the way • ETA ${activeOrder?.eta || 14} mins (Driver: ${activeOrder?.driver || "Yonas M."} 🛵)`}
                  </span>
                </span>
              </div>
              <Link
                href="/dashboard/customer/tracking"
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#7a1c44] transition"
              >
                Track Live Route
              </Link>
            </div>

            {/* 4-Step Progress Bar */}
            <div className="relative pt-2">
              <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-[#7a1c44] rounded-full" />
              </div>
              <div className="grid grid-cols-4 text-[11px] font-medium text-slate-500 mt-2">
                <div className="text-[#7a1c44] font-semibold">● Order Confirmed</div>
                <div className="text-center text-[#7a1c44] font-semibold">● Preparing</div>
                <div className="text-center text-[#7a1c44] font-bold">◉ Out for Delivery</div>
                <div className="text-right text-slate-400">○ Arrived</div>
              </div>
            </div>
          </div>

          {/* Quick Categories */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Quick Categories</h2>
            <div className="flex flex-wrap gap-2">
              {quickCategories.map((cat) => {
                const active = selectedCategory === cat.label;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(active ? null : cat.label)
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                      active
                        ? "bg-[#7a1c44] border-[#7a1c44] text-white"
                        : "bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Promo Banner */}
          <div className="rounded-xl bg-gradient-to-r from-[#fdf2f4] via-[#fce7ec] to-[#f9d8e0] border border-rose-200/70 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Berry Deals:{" "}
                <span className="text-[#7a1c44]">25% OFF</span> on Popular Nearby Shops!
              </h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-600 font-medium">
                <span>Use code:</span>
                <span className="px-2.5 py-1 rounded-md bg-[#7a1c44] text-white font-bold tracking-wide">
                  BERRY25
                </span>
              </div>
            </div>
            <Link
              href="/dashboard/customer/offers"
              className="px-4 py-2 rounded-lg bg-white border border-rose-200 text-xs font-bold text-[#7a1c44] hover:bg-rose-50 transition"
            >
              View All Deals →
            </Link>
          </div>

          {/* Popular Nearby Shops */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Popular Nearby Shops
              </h2>
              <Link
                href="/dashboard/customer/browse"
                className="text-xs font-semibold text-[#7a1c44] hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredShops.map((shop) => (
                <Link
                  key={shop.id}
                  href={`/dashboard/customer/browse/${shop.id}`}
                  className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-sm hover:shadow-md transition flex items-center gap-3.5"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#fdf2f8] flex items-center justify-center text-3xl shrink-0">
                    {shop.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-xs font-bold text-slate-900 truncate">
                        {shop.name}
                      </h3>
                      <span className="text-[11px] font-bold text-slate-800 shrink-0">
                        {shop.rating} <span className="text-amber-400">★</span>
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                      <span>📍 {shop.distance}</span>
                      <span>⏱️ {shop.time}</span>
                    </div>
                    {shop.freeDelivery && (
                      <div className="text-[11px] font-semibold text-emerald-600 mt-1">
                        Free Delivery
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom Row: Quick Reorder & Favorites (8 cols) + Special Offers & Coupons (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Quick Reorder &amp; Favorites
                </h2>
                <Link
                  href="/dashboard/customer/orders"
                  className="text-xs font-semibold text-[#7a1c44] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {quickReorders.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200/80 p-3 flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-2xl shrink-0">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.shop}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="text-xs font-extrabold text-slate-900">
                          ETB {item.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleReorder(item)}
                          className="px-2.5 py-1 rounded-md bg-[#7a1c44] hover:bg-[#611435] text-white text-[11px] font-semibold transition"
                        >
                          {reorderedId === item.id ? "Added ✓" : "Reorder"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                Today&apos;s Special Offers &amp; Coupons
              </h2>

              <Link
                href="/dashboard/customer/offers"
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 hover:border-[#7a1c44]/40 hover:bg-[#fdf2f8]/40 transition"
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-800">
                  <span className="text-[#7a1c44]">🏷️</span>
                  <span>Get ETB 100 off your next order</span>
                </div>
                <span className="text-slate-400">›</span>
              </Link>

              <Link
                href="/dashboard/customer/offers"
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 hover:border-[#7a1c44]/40 hover:bg-[#fdf2f8]/40 transition"
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-800">
                  <span className="text-[#7a1c44]">🚚</span>
                  <span>Free delivery on orders over ETB 600</span>
                </div>
                <span className="text-slate-400">›</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
