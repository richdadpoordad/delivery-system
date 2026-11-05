'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Shop {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  deliveryTime: number;
  deliveryFee: number;
  minimumOrder: number;
  isOpen: boolean;
  offer?: string;
  image: string;
}

const shops: Shop[] = [
  {
    id: '1',
    name: 'Yod Abyssinia Restaurant',
    category: 'Ethiopian',
    rating: 4.8,
    reviews: 342,
    deliveryTime: 20,
    deliveryFee: 100,
    minimumOrder: 250,
    isOpen: true,
    offer: '20% off',
    image: '🏪',
  },
  {
    id: '2',
    name: 'Kategna Traditional Food',
    category: 'Traditional',
    rating: 4.6,
    reviews: 218,
    deliveryTime: 25,
    deliveryFee: 80,
    minimumOrder: 200,
    isOpen: true,
    image: '🏪',
  },
  {
    id: '3',
    name: 'Pizza Palace',
    category: 'Italian',
    rating: 4.5,
    reviews: 156,
    deliveryTime: 30,
    deliveryFee: 120,
    minimumOrder: 300,
    isOpen: true,
    offer: 'Free delivery',
    image: '🏪',
  },
  {
    id: '4',
    name: 'Grocery Express',
    category: 'Groceries',
    rating: 4.7,
    reviews: 289,
    deliveryTime: 15,
    deliveryFee: 50,
    minimumOrder: 100,
    isOpen: true,
    image: '🏪',
  },
];

export default function BrowsePage() {
  const [filters, setFilters] = useState({
    category: '',
    rating: 0,
    deliveryTime: 60,
    openNow: false,
    hasOffer: false,
  });

  const [sortBy, setSortBy] = useState('nearest');

  const filteredShops = shops.filter((shop) => {
    if (filters.category && shop.category !== filters.category) return false;
    if (filters.rating && shop.rating < filters.rating) return false;
    if (filters.deliveryTime && shop.deliveryTime > filters.deliveryTime) return false;
    if (filters.openNow && !shop.isOpen) return false;
    if (filters.hasOffer && !shop.offer) return false;
    return true;
  });

  const sortedShops = [...filteredShops].sort((a, b) => {
    switch (sortBy) {
      case 'fastest':
        return a.deliveryTime - b.deliveryTime;
      case 'rating':
        return b.rating - a.rating;
      case 'price':
        return a.deliveryFee - b.deliveryFee;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Browse Shops</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Discover restaurants and stores near you</p>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 h-fit">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Filters</h2>

              {/* Category */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="">All Categories</option>
                  <option value="Ethiopian">Ethiopian</option>
                  <option value="Italian">Italian</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Traditional">Traditional</option>
                </select>
              </div>

              {/* Rating */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Minimum Rating</label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: parseFloat(e.target.value) })}
                    className="w-full"
                  />
                  <span className="text-sm font-bold">{filters.rating.toFixed(1)}⭐</span>
                </div>
              </div>

              {/* Delivery Time */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Delivery Time</label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="60"
                    step="5"
                    value={filters.deliveryTime}
                    onChange={(e) => setFilters({ ...filters, deliveryTime: parseInt(e.target.value) })}
                    className="w-full"
                  />
                  <span className="text-sm font-bold">{filters.deliveryTime} min</span>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.openNow}
                    onChange={(e) => setFilters({ ...filters, openNow: e.target.checked })}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Open Now</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.hasOffer}
                    onChange={(e) => setFilters({ ...filters, hasOffer: e.target.checked })}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Has Offers</span>
                </label>
              </div>

              <button
                onClick={() =>
                  setFilters({
                    category: '',
                    rating: 0,
                    deliveryTime: 60,
                    openNow: false,
                    hasOffer: false,
                  })
                }
                className="w-full mt-6 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold text-sm transition-colors"
              >
                Reset Filters
              </button>
            </div>

            {/* Shops List */}
            <div className="lg:col-span-3 space-y-4">
              {/* Sort Options */}
              <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-600 dark:text-slate-400">{sortedShops.length} shops available</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                >
                  <option value="nearest">Nearest</option>
                  <option value="fastest">Fastest</option>
                  <option value="rating">Top Rated</option>
                  <option value="price">Lowest Delivery Fee</option>
                </select>
              </div>

              {/* Shop Cards */}
              <div className="space-y-3">
                {sortedShops.map((shop) => (
                  <Link key={shop.id} href={`/dashboard/customer/shop/${shop.id}`}>
                    <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all border border-slate-200 dark:border-slate-700 cursor-pointer group">
                      <div className="flex gap-4">
                        {/* Image */}
                        <div className="w-32 h-32 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-5xl flex-shrink-0 group-hover:scale-110 transition-transform overflow-hidden">
                          {shop.image}
                        </div>

                        {/* Info */}
                        <div className="flex-1 p-4 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white">{shop.name}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{shop.category}</p>
                              </div>
                              {shop.offer && (
                                <div className="bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold whitespace-nowrap">
                                  {shop.offer}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                              <span className="flex items-center gap-1">
                                ⭐ {shop.rating} <span className="text-xs">({shop.reviews})</span>
                              </span>
                              <span>{shop.isOpen ? '✅ Open' : '❌ Closed'}</span>
                            </div>
                          </div>

                          {/* Meta */}
                          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                            <span>📦 {shop.deliveryTime} min delivery</span>
                            <span>💵 ETB {shop.deliveryFee}</span>
                            <span>Min: ETB {shop.minimumOrder}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
