'use client';

import { useState } from 'react';
import { Star, MapPin, Clock, Heart, TrendingUp, Filter, ChevronDown } from 'lucide-react';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Vendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  deliveryTime: string;
  deliveryFee: number;
  image: string;
  isOpen: boolean;
  offer?: string;
  cuisine: string;
  minOrder: number;
  distance: string;
  isFavorite: boolean;
}

export default function BrowsePage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(['1', '3', '7']);

  const categories = [
    { id: 'all', name: 'All', icon: '🍽️', count: 1200 },
    { id: 'pizza', name: 'Pizza', icon: '🍕', count: 180 },
    { id: 'burgers', name: 'Burgers', icon: '🍔', count: 150 },
    { id: 'asian', name: 'Asian', icon: '🍜', count: 220 },
    { id: 'ethiopian', name: 'Ethiopian', icon: '🇪🇹', count: 280 },
    { id: 'desserts', name: 'Desserts', icon: '🍰', count: 95 },
    { id: 'healthy', name: 'Healthy', icon: '🥗', count: 130 },
    { id: 'coffee', name: 'Coffee', icon: '☕', count: 85 }
  ];

  const [vendors, setVendors] = useState<Vendor[]>([
    {
      id: '1',
      name: 'Pizza Perfection',
      category: 'Italian',
      rating: 4.8,
      reviews: 2340,
      deliveryTime: '20-30 min',
      deliveryFee: 25,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop',
      isOpen: true,
      offer: '20% OFF',
      cuisine: 'Pizza, Italian',
      minOrder: 100,
      distance: '2.3 km',
      isFavorite: true
    },
    {
      id: '2',
      name: 'Burger Kingdom',
      category: 'Fast Food',
      rating: 4.6,
      reviews: 1890,
      deliveryTime: '15-25 min',
      deliveryFee: 20,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Burgers, Fast Food',
      minOrder: 80,
      distance: '1.8 km',
      isFavorite: false
    },
    {
      id: '3',
      name: 'Sushi Masters',
      category: 'Japanese',
      rating: 4.9,
      reviews: 3210,
      deliveryTime: '30-40 min',
      deliveryFee: 35,
      image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&h=400&fit=crop',
      isOpen: true,
      offer: 'FREE DELIVERY',
      cuisine: 'Sushi, Japanese',
      minOrder: 150,
      distance: '3.5 km',
      isFavorite: true
    },
    {
      id: '4',
      name: 'Taco Fiesta',
      category: 'Mexican',
      rating: 4.5,
      reviews: 1456,
      deliveryTime: '20-30 min',
      deliveryFee: 25,
      image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Mexican, Tacos',
      minOrder: 90,
      distance: '2.1 km',
      isFavorite: false
    },
    {
      id: '5',
      name: 'Pasta Paradise',
      category: 'Italian',
      rating: 4.7,
      reviews: 2100,
      deliveryTime: '25-35 min',
      deliveryFee: 30,
      image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Pasta, Italian',
      minOrder: 120,
      distance: '2.8 km',
      isFavorite: false
    },
    {
      id: '6',
      name: 'Healthy Bowl Co',
      category: 'Healthy',
      rating: 4.8,
      reviews: 1678,
      deliveryTime: '15-25 min',
      deliveryFee: 20,
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
      isOpen: true,
      offer: '15% OFF',
      cuisine: 'Salads, Bowls, Healthy',
      minOrder: 85,
      distance: '1.5 km',
      isFavorite: false
    },
    {
      id: '7',
      name: 'Ramen House',
      category: 'Asian',
      rating: 4.9,
      reviews: 2890,
      deliveryTime: '25-35 min',
      deliveryFee: 30,
      image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Ramen, Japanese',
      minOrder: 110,
      distance: '3.2 km',
      isFavorite: true
    },
    {
      id: '8',
      name: 'Steak House Elite',
      category: 'Steakhouse',
      rating: 4.7,
      reviews: 1234,
      deliveryTime: '35-45 min',
      deliveryFee: 40,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=400&fit=crop',
      isOpen: false,
      cuisine: 'Steak, American',
      minOrder: 200,
      distance: '4.5 km',
      isFavorite: false
    },
    {
      id: '9',
      name: 'Indian Spice Kitchen',
      category: 'Indian',
      rating: 4.6,
      reviews: 1987,
      deliveryTime: '30-40 min',
      deliveryFee: 35,
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&h=400&fit=crop',
      isOpen: true,
      offer: 'BUY 1 GET 1',
      cuisine: 'Indian, Curry',
      minOrder: 130,
      distance: '3.8 km',
      isFavorite: false
    },
    {
      id: '10',
      name: 'Fried Chicken Express',
      category: 'Fast Food',
      rating: 4.5,
      reviews: 2567,
      deliveryTime: '15-25 min',
      deliveryFee: 20,
      image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Chicken, Fast Food',
      minOrder: 75,
      distance: '1.9 km',
      isFavorite: false
    },
    {
      id: '11',
      name: 'Vegan Delight',
      category: 'Vegan',
      rating: 4.8,
      reviews: 1456,
      deliveryTime: '20-30 min',
      deliveryFee: 25,
      image: 'https://images.unsplash.com/photo-1540914124281-342587941389?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Vegan, Plant-based',
      minOrder: 95,
      distance: '2.5 km',
      isFavorite: false
    },
    {
      id: '12',
      name: 'BBQ Nation',
      category: 'BBQ',
      rating: 4.7,
      reviews: 1789,
      deliveryTime: '30-40 min',
      deliveryFee: 35,
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'BBQ, Grilled',
      minOrder: 140,
      distance: '3.4 km',
      isFavorite: false
    },
    {
      id: '13',
      name: 'Thai Cuisine Express',
      category: 'Thai',
      rating: 4.6,
      reviews: 1678,
      deliveryTime: '25-35 min',
      deliveryFee: 30,
      image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600&h=400&fit=crop',
      isOpen: true,
      offer: '25% OFF',
      cuisine: 'Thai, Asian',
      minOrder: 100,
      distance: '2.9 km',
      isFavorite: false
    },
    {
      id: '14',
      name: 'Cake & Bake',
      category: 'Bakery',
      rating: 4.9,
      reviews: 2234,
      deliveryTime: '20-30 min',
      deliveryFee: 25,
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Cakes, Desserts, Bakery',
      minOrder: 60,
      distance: '1.7 km',
      isFavorite: false
    },
    {
      id: '15',
      name: 'Mediterranean Grill',
      category: 'Mediterranean',
      rating: 4.7,
      reviews: 1567,
      deliveryTime: '25-35 min',
      deliveryFee: 30,
      image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Mediterranean, Greek',
      minOrder: 115,
      distance: '3.1 km',
      isFavorite: false
    },
    {
      id: '16',
      name: 'Coffee Corner',
      category: 'Coffee Shop',
      rating: 4.8,
      reviews: 3456,
      deliveryTime: '10-20 min',
      deliveryFee: 15,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop',
      isOpen: true,
      cuisine: 'Coffee, Pastries',
      minOrder: 50,
      distance: '1.2 km',
      isFavorite: false
    }
  ]);

  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(fav => fav !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    if (selectedCategory === 'all') return true;
    return vendor.cuisine.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Page Title */}
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-[#7a1c44] to-[#9d174d] bg-clip-text text-transparent mb-2">
                  🏪 Browse Vendors
                </h1>
                <p className="text-gray-600">{filteredVendors.length} vendors available</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  <Filter className="w-5 h-5" />
                  Filters
                </button>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-purple-200 scrollbar-track-transparent">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center px-6 py-4 rounded-2xl whitespace-nowrap font-semibold transition-all min-w-[120px] ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-3xl mb-2">{cat.icon}</span>
                  <span className="text-sm">{cat.name}</span>
                  <span className="text-xs opacity-80 mt-1">{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sort Bar */}
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-4 border border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy('popular')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    sortBy === 'popular'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  🔥 Popular
                </button>
                <button
                  onClick={() => setSortBy('rating')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    sortBy === 'rating'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  ⭐ Top Rated
                </button>
                <button
                  onClick={() => setSortBy('distance')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    sortBy === 'distance'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  📍 Nearest
                </button>
                <button
                  onClick={() => setSortBy('fast')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    sortBy === 'fast'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  ⚡ Fastest
                </button>
              </div>
            </div>
          </div>

          {/* Vendors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover:shadow-emerald-200/50 transition-all group cursor-pointer"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Overlay */}
                  {!vendor.isOpen && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-4 py-2 rounded-full font-semibold">
                        Closed
                      </span>
                    </div>
                  )}

                  {/* Offer Badge */}
                  {vendor.offer && vendor.isOpen && (
                    <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      {vendor.offer}
                    </div>
                  )}

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(vendor.id);
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:scale-110 transition-all"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(vendor.id)
                          ? 'fill-red-500 text-red-500'
                          : 'text-gray-600'
                      }`}
                    />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-bold text-gray-800 line-clamp-1">
                      {vendor.name}
                    </h3>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-1">{vendor.cuisine}</p>

                  {/* Rating & Reviews */}
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold text-gray-800">{vendor.rating}</span>
                      <span className="text-sm text-gray-500">({vendor.reviews})</span>
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{vendor.deliveryTime}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{vendor.distance}</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="text-sm">
                      <span className="text-gray-500">Delivery: </span>
                      <span className="font-semibold text-gray-800">ETB {vendor.deliveryFee}</span>
                    </div>
                    <button className="px-4 py-2 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all">
                      Order
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
