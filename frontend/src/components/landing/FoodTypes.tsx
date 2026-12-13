"use client";

import React, { useState } from "react";
import Link from "next/link";

interface FoodType {
  id: string;
  name: string;
  icon: string;
  image: string;
  description: string;
  vendorCount: number;
}

const foodTypes: FoodType[] = [
  {
    id: "traditional",
    name: "Ethiopian",
    icon: "🍲",
    image:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=300&auto=format&fit=crop&q=85",
    description: "Traditional injera, doro wat",
    vendorCount: 120,
  },
  {
    id: "fast-food",
    name: "Fast Food",
    icon: "🍔",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=85",
    description: "Burgers, pizzas",
    vendorCount: 85,
  },
  {
    id: "coffee",
    name: "Coffee",
    icon: "☕",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&auto=format&fit=crop&q=85",
    description: "Premium Ethiopian coffee",
    vendorCount: 45,
  },
  {
    id: "healthy",
    name: "Healthy",
    icon: "🥗",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&auto=format&fit=crop&q=85",
    description: "Fresh salads, smoothies",
    vendorCount: 60,
  },
  {
    id: "desserts",
    name: "Desserts",
    icon: "🍰",
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=300&auto=format&fit=crop&q=85",
    description: "Cakes, pastries",
    vendorCount: 50,
  },
  {
    id: "groceries",
    name: "Groceries",
    icon: "🥬",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=85",
    description: "Vegetables, fruits",
    vendorCount: 95,
  },
  {
    id: "seafood",
    name: "Seafood",
    icon: "🐟",
    image:
      "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=300&auto=format&fit=crop&q=85",
    description: "Fresh fish dishes",
    vendorCount: 35,
  },
  {
    id: "drinks",
    name: "Beverages",
    icon: "🥤",
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300&auto=format&fit=crop&q=85",
    description: "Juices, smoothies",
    vendorCount: 70,
  },
  {
    id: "pizza",
    name: "Pizza",
    icon: "🍕",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&auto=format&fit=crop&q=85",
    description: "Italian style pizzas",
    vendorCount: 55,
  },
  {
    id: "chicken",
    name: "Chicken",
    icon: "🍗",
    image:
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=300&auto=format&fit=crop&q=85",
    description: "Grilled chicken dishes",
    vendorCount: 40,
  },
  {
    id: "sushi",
    name: "Sushi",
    icon: "🍣",
    image:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300&auto=format&fit=crop&q=85",
    description: "Japanese sushi rolls",
    vendorCount: 25,
  },
  {
    id: "breakfast",
    name: "Breakfast",
    icon: "🥞",
    image:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=300&auto=format&fit=crop&q=85",
    description: "Morning breakfast items",
    vendorCount: 65,
  },
];

export default function FoodTypes() {
  const [selectedFood, setSelectedFood] = useState<FoodType | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <section id="food-types" className="py-16 sm:py-24 bg-gradient-to-br from-white via-emerald-50 to-teal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Browse by Food Type
          </h2>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto">
            Explore a wide variety of cuisines and food categories. Click on any
            category to discover restaurants and start ordering.
          </p>
        </div>

        {/* Food Types Grid - Full Horizontal Width */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3 max-w-7xl mx-auto">
          {foodTypes.map((food) => (
            <div
              key={food.id}
              onClick={() => setSelectedFood(food)}
              className="group relative cursor-pointer"
            >
              {/* Card */}
              <div className="relative aspect-square rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-lg transition-all duration-300 group-hover:scale-105 border border-slate-200 hover:border-[#7a1c44]">
                {/* Image */}
                <img
                  src={food.image}
                  alt={food.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent" />

                {/* Heart Icon */}
                <button
                  onClick={(e) => toggleFavorite(e, food.id)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow hover:scale-110 transition-transform"
                >
                  <span
                    className={
                      favorites.has(food.id)
                        ? "text-red-500"
                        : "text-slate-400 hover:text-red-500"
                    }
                  >
                    {favorites.has(food.id) ? "❤️" : "🤍"}
                  </span>
                </button>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <div className="text-lg mb-0.5">{food.icon}</div>
                  <h3 className="font-bold text-white text-[10px] sm:text-xs leading-tight mb-0.5">
                    {food.name}
                  </h3>
                  <p className="text-white/90 text-[8px] line-clamp-1 mb-0.5">
                    {food.description}
                  </p>
                  <p className="text-emerald-300 text-[8px] font-semibold">
                    {food.vendorCount} vendors
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Register/Login Modal */}
        {selectedFood && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            onClick={() => setSelectedFood(null)}
          >
            <div
              className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid md:grid-cols-2">
                {/* Left Side - Auth Options */}
                <div className="p-6 sm:p-8 bg-gradient-to-br from-emerald-50 to-teal-50">
                  <button
                    onClick={() => setSelectedFood(null)}
                    className="absolute top-4 left-4 w-8 h-8 rounded-full bg-slate-100 backdrop-blur flex items-center justify-center text-slate-700 hover:scale-110 transition-transform"
                  >
                    ✕
                  </button>

                  <div className="mt-8">
                    <div className="text-5xl mb-4">🔐</div>
                    <h3 className="text-2xl font-extrabold text-slate-900 mb-3">
                      Start Ordering
                    </h3>
                    <p className="text-slate-600 mb-6">
                      Register or login to browse {selectedFood.vendorCount}{" "}
                      {selectedFood.name} restaurants and place your first
                      order.
                    </p>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <Link
                        href="/register"
                        onClick={() => setSelectedFood(null)}
                        className="w-full py-3.5 px-6 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white font-bold text-base shadow-lg shadow-[#7a1c44]/30 hover:shadow-[#7a1c44]/40 transition-all flex items-center justify-center gap-2"
                      >
                        <span>🎉</span>
                        <span>Create Account</span>
                      </Link>
                      <Link
                        href="/login"
                        onClick={() => setSelectedFood(null)}
                        className="w-full py-3.5 px-6 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-base border-2 border-slate-200 transition-all flex items-center justify-center gap-2"
                      >
                        <span>📱</span>
                        <span>Sign In</span>
                      </Link>
                    </div>

                    {/* Quick Links */}
                    <div className="mt-6 pt-6 border-t border-gray-800">
                      <div className="flex items-center gap-4">
                        <Link
                          href="/register"
                          onClick={() => setSelectedFood(null)}
                          className="text-sm font-medium text-[#9d174d] hover:text-emerald-300 transition-colors"
                        >
                          Register →
                        </Link>
                        <span className="text-gray-600">|</span>
                        <Link
                          href="/login"
                          onClick={() => setSelectedFood(null)}
                          className="text-sm font-medium text-[#9d174d] hover:text-emerald-300 transition-colors"
                        >
                          Login →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side - Food Info */}
                <div className="relative h-64 md:h-auto">
                  <img
                    src={selectedFood.image}
                    alt={selectedFood.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                    <div className="text-5xl mb-2">{selectedFood.icon}</div>
                    <h3 className="text-3xl font-extrabold text-white mb-2">
                      {selectedFood.name}
                    </h3>
                    <p className="text-white/90 mb-3">
                      {selectedFood.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-white/90">
                      <span className="font-semibold text-emerald-300">
                        {selectedFood.vendorCount} restaurants
                      </span>
                      <span>•</span>
                      <span>Available in Addis Ababa</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
