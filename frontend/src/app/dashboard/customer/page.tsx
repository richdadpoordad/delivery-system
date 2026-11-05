'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Shop {
  id: string;
  name: string;
  category: string;
  rating: number;
  deliveryTime: number;
  deliveryFee: number;
  image: string;
  isOpen: boolean;
  offer?: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  shopName: string;
  rating: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: 'preparing' | 'ready' | 'on_the_way' | 'delivered';
  items: string;
  total: number;
  estimatedTime: number;
  vendor: string;
}

const categories = [
  { name: 'Food', icon: '🍕', color: 'from-orange-400 to-red-500' },
  { name: 'Groceries', icon: '🛒', color: 'from-green-400 to-emerald-500' },
  { name: 'Pharmacy', icon: '💊', color: 'from-blue-400 to-cyan-500' },
  { name: 'Bakery', icon: '🍰', color: 'from-pink-400 to-rose-500' },
  { name: 'Coffee', icon: '☕', color: 'from-amber-400 to-orange-500' },
  { name: 'Desserts', icon: '🍦', color: 'from-purple-400 to-pink-500' },
];

const nearbyShops: Shop[] = [
  {
    id: '1',
    name: 'Yod Abyssinia',
    category: 'Ethiopian',
    rating: 4.8,
    deliveryTime: 20,
    deliveryFee: 100,
    image: '🏪',
    isOpen: true,
    offer: '20% off',
  },
  {
    id: '2',
    name: 'Kategna',
    category: 'Traditional',
    rating: 4.6,
    deliveryTime: 25,
    deliveryFee: 80,
    image: '🏪',
    isOpen: true,
  },
  {
    id: '3',
    name: 'Pizza Hut',
    category: 'Italian',
    rating: 4.5,
    deliveryTime: 30,
    deliveryFee: 120,
    image: '🏪',
    isOpen: true,
    offer: 'Free delivery',
  },
];

const activeOrder: Order = {
  id: 'ord-001',
  orderNumber: 'BRY-2024-001',
  status: 'on_the_way',
  items: '3 items from Yod Abyssinia',
  total: 890,
  estimatedTime: 12,
  vendor: 'Yod Abyssinia',
};

const recentSearches = ['Pizza', 'Injera', 'Groceries', 'Pharmacy'];

export default function CustomerDashboardHome() {
  const [deliveryAddress, setDeliveryAddress] = useState('Home - Bole, Addis Ababa');
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFavorite = (shopId: string) => {
    setFavorites((prev) =>
      prev.includes(shopId) ? prev.filter((id) => id !== shopId) : [...prev, shopId]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'ready':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'on_the_way':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'preparing':
        return 'Preparing Order';
      case 'ready':
        return 'Ready for Pickup';
      case 'on_the_way':
        return 'On The Way';
      case 'delivered':
        return 'Delivered';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      {/* Main Content */}
      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Home</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                📍 {deliveryAddress}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <svg className="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <svg className="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.5 1.5H3.75A2.25 2.25 0 001.5 3.75v16.5A2.25 2.25 0 003.75 22.5h16.5a2.25 2.25 0 002.25-2.25V13.5m-20-12h6m-6 6h6m-6 6h6m6-12v6m0 0v6m0-6h6" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Search Bar */}
          <div className="space-y-4">
            <div className="relative">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search shops, products, categories..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent"
              />
            </div>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-500">Recent:</span>
                {recentSearches.map((search) => (
                  <button
                    key={search}
                    className="text-xs px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-100 dark:hover:bg-emerald-900 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    {search}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Order Card */}
          {activeOrder && (
            <Link href="/dashboard/customer/tracking">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <p className="text-sm font-semibold opacity-90">Active Order</p>
                    <h3 className="text-lg font-bold">{activeOrder.vendor}</h3>
                    <p className="text-sm opacity-90">{activeOrder.items}</p>
                    <div className="flex items-center gap-2 pt-2">
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold bg-white/20`}>
                        {getStatusText(activeOrder.status)}
                      </span>
                      <span className="text-sm font-semibold">⏱️ {activeOrder.estimatedTime} min</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">🚗</p>
                    <p className="text-sm mt-2 opacity-90">Tap to track</p>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Banners/Promotions */}
          <div className="space-y-3">
            <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-6 text-white overflow-hidden relative h-40 flex items-end">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white blur-3xl" />
              </div>
              <div className="relative z-10">
                <p className="text-sm font-semibold">🎉 Limited Time</p>
                <h2 className="text-2xl font-bold mb-2">50% Off Your First Order</h2>
                <button className="px-4 py-2 bg-white text-rose-600 font-bold rounded-lg hover:bg-opacity-90 transition-all">
                  Claim Now
                </button>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Categories</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  className={`p-4 rounded-2xl bg-gradient-to-br ${cat.color} text-white font-bold text-center hover:scale-105 transition-transform shadow-md hover:shadow-lg`}
                >
                  <p className="text-3xl mb-1">{cat.icon}</p>
                  <p className="text-sm">{cat.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Nearby Shops */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nearby Shops</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nearbyShops.map((shop) => (
                <Link key={shop.id} href={`/dashboard/customer/browse/${shop.id}`}>
                  <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all group cursor-pointer border border-slate-200 dark:border-slate-700">
                    <div className="relative h-40 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform overflow-hidden">
                      {shop.image}
                      {shop.offer && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
                          {shop.offer}
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{shop.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{shop.category}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400">⭐</span>
                          <span className="font-bold text-slate-900 dark:text-white">{shop.rating}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">({Math.floor(Math.random() * 100 + 20)} reviews)</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            toggleFavorite(shop.id);
                          }}
                          className={`text-xl transition-transform hover:scale-125 ${favorites.includes(shop.id) ? '❤️' : '🤍'}`}
                        >
                          {favorites.includes(shop.id) ? '❤️' : '🤍'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                        <span>📦 {shop.deliveryTime} min</span>
                        <span>💵 ETB {shop.deliveryFee}</span>
                        <span>{shop.isOpen ? '✅ Open' : '❌ Closed'}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Popular Products */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Popular Right Now</h2>
              <Link href="/dashboard/customer/browse" className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all border border-slate-200 dark:border-slate-700 cursor-pointer group">
                  <div className="h-32 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
                    🍽️
                  </div>
                  <div className="p-3 space-y-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">Popular Dish {i}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">From Restaurant Name</p>
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">ETB {150 + i * 50}</p>
                      <button className="text-lg">➕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
