'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';import CustomerSidebar from '@/components/dashboard/CustomerSidebar';import { useState } from 'react';
import { Heart, Star, MapPin, Clock, ShoppingCart, Trash2, Grid, List } from 'lucide-react';

interface FavoriteVendor {
  id: string;
  name: string;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  distance: string;
  isOpen: boolean;
  savedDate: string;
}

interface FavoriteItem {
  id: string;
  name: string;
  image: string;
  price: number;
  vendorName: string;
  vendorId: string;
  category: string;
  rating: number;
  savedDate: string;
}

export default function FavoritesPage() {
  const [activeTab, setActiveTab] = useState<'vendors' | 'items'>('vendors');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [favoriteVendors, setFavoriteVendors] = useState<FavoriteVendor[]>([
    {
      id: '1',
      name: '🍔 Burger Palace',
      image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
      category: 'Fast Food',
      rating: 4.8,
      reviews: 2340,
      deliveryTime: '20-30 min',
      deliveryFee: 25,
      minOrder: 100,
      distance: '2.3 km',
      isOpen: true,
      savedDate: '2026-11-01'
    },
    {
      id: '2',
      name: '🍕 Pizza Heaven',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
      category: 'Italian',
      rating: 4.9,
      reviews: 3210,
      deliveryTime: '25-35 min',
      deliveryFee: 30,
      minOrder: 150,
      distance: '3.1 km',
      isOpen: true,
      savedDate: '2026-10-28'
    },
    {
      id: '3',
      name: '🍜 Noodle House',
      image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
      category: 'Asian',
      rating: 4.7,
      reviews: 1890,
      deliveryTime: '30-40 min',
      deliveryFee: 20,
      minOrder: 120,
      distance: '4.2 km',
      isOpen: false,
      savedDate: '2026-10-25'
    },
    {
      id: '4',
      name: '🥗 Fresh Salads Co',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
      category: 'Healthy',
      rating: 4.6,
      reviews: 980,
      deliveryTime: '15-25 min',
      deliveryFee: 15,
      minOrder: 80,
      distance: '1.8 km',
      isOpen: true,
      savedDate: '2026-10-20'
    }
  ]);

  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([
    {
      id: '1',
      name: 'Classic Cheeseburger',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
      price: 189,
      vendorName: 'Burger Palace',
      vendorId: '1',
      category: 'Burgers',
      rating: 4.8,
      savedDate: '2026-11-02'
    },
    {
      id: '2',
      name: 'Margherita Pizza',
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
      price: 299,
      vendorName: 'Pizza Heaven',
      vendorId: '2',
      category: 'Pizza',
      rating: 4.9,
      savedDate: '2026-10-30'
    },
    {
      id: '3',
      name: 'Pad Thai Noodles',
      image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400',
      price: 159,
      vendorName: 'Noodle House',
      vendorId: '3',
      category: 'Noodles',
      rating: 4.7,
      savedDate: '2026-10-28'
    },
    {
      id: '4',
      name: 'Caesar Salad Bowl',
      image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
      price: 129,
      vendorName: 'Fresh Salads Co',
      vendorId: '4',
      category: 'Salads',
      rating: 4.6,
      savedDate: '2026-10-26'
    },
    {
      id: '5',
      name: 'Pepperoni Pizza',
      image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400',
      price: 349,
      vendorName: 'Pizza Heaven',
      vendorId: '2',
      category: 'Pizza',
      rating: 4.9,
      savedDate: '2026-10-24'
    },
    {
      id: '6',
      name: 'Chicken Burger',
      image: 'https://images.unsplash.com/photo-1562547231-c0a93c6f3c0b?w=400',
      price: 199,
      vendorName: 'Burger Palace',
      vendorId: '1',
      category: 'Burgers',
      rating: 4.7,
      savedDate: '2026-10-22'
    }
  ]);

  const categories = ['all', 'Fast Food', 'Italian', 'Asian', 'Healthy', 'Pizza', 'Burgers', 'Noodles', 'Salads'];

  const removeVendor = (id: string) => {
    setFavoriteVendors(favoriteVendors.filter(v => v.id !== id));
  };

  const removeItem = (id: string) => {
    setFavoriteItems(favoriteItems.filter(i => i.id !== id));
  };

  const addToCart = (itemId: string) => {
    console.log('Added to cart:', itemId);
    // Integration with cart context will be added
  };

  const filteredVendors = selectedCategory === 'all' 
    ? favoriteVendors 
    : favoriteVendors.filter(v => v.category === selectedCategory);

  const filteredItems = selectedCategory === 'all' 
    ? favoriteItems 
    : favoriteItems.filter(i => i.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#7a1c44] to-[#9d174d] bg-clip-text text-transparent mb-2">
                ❤️ My Favorites
              </h1>
              <p className="text-gray-600">Your saved vendors and favorite items</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-pink-600">
                {activeTab === 'vendors' ? favoriteVendors.length : favoriteItems.length}
              </div>
              <div className="text-sm text-gray-500">
                {activeTab === 'vendors' ? 'Saved Vendors' : 'Favorite Items'}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('vendors')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'vendors'
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🏪 Vendors ({favoriteVendors.length})
              </button>
              <button
                onClick={() => setActiveTab('items')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'items'
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🍽️ Items ({favoriteItems.length})
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === 'grid'
                    ? 'bg-pink-100 text-pink-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === 'list'
                    ? 'bg-pink-100 text-pink-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto mt-4 pb-2 scrollbar-thin scrollbar-thumb-pink-200 scrollbar-track-transparent">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? '🎯 All' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Vendors Tab */}
        {activeTab === 'vendors' && (
          <>
            {filteredVendors.length === 0 ? (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
                <div className="text-6xl mb-4">💔</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Favorite Vendors</h3>
                <p className="text-gray-600">Start adding vendors to your favorites!</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVendors.map((vendor) => (
                  <div
                    key={vendor.id}
                    className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover:shadow-pink-200/50 transition-all group"
                  >
                    <div className="relative">
                      <img
                        src={vendor.image}
                        alt={vendor.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <button
                          onClick={() => removeVendor(vendor.id)}
                          className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-pink-500 hover:text-white transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {!vendor.isOpen && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <span className="bg-red-500 text-white px-4 py-2 rounded-full font-semibold">
                            Closed
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-bold text-gray-800">{vendor.name}</h3>
                        <span className="px-3 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-semibold">
                          {vendor.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{vendor.rating}</span>
                          <span>({vendor.reviews})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{vendor.deliveryTime}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-4">
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{vendor.distance}</span>
                        </div>
                        <div className="text-gray-600">
                          Delivery: <span className="font-semibold">ETB {vendor.deliveryFee}</span>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500 mb-4">
                        Saved on {new Date(vendor.savedDate).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </div>

                      <button className="w-full py-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                        🛒 Order Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredVendors.map((vendor) => (
                  <div
                    key={vendor.id}
                    className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20 hover:shadow-pink-200/50 transition-all"
                  >
                    <div className="flex gap-6">
                      <img
                        src={vendor.image}
                        alt={vendor.name}
                        className="w-32 h-32 object-cover rounded-2xl"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-1">{vendor.name}</h3>
                            <span className="px-3 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-semibold">
                              {vendor.category}
                            </span>
                          </div>
                          <button
                            onClick={() => removeVendor(vendor.id)}
                            className="p-2 hover:bg-pink-100 rounded-xl transition-all"
                          >
                            <Trash2 className="w-5 h-5 text-pink-600" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-6 mb-3">
                          <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">{vendor.rating}</span>
                            <span className="text-gray-600">({vendor.reviews} reviews)</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-5 h-5" />
                            <span>{vendor.deliveryTime}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-5 h-5" />
                            <span>{vendor.distance}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            Delivery: <span className="font-semibold text-gray-800">ETB {vendor.deliveryFee}</span>
                            {' • '}
                            Min Order: <span className="font-semibold text-gray-800">ETB {vendor.minOrder}</span>
                          </div>
                          <button className="px-6 py-2 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                            🛒 Order Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Items Tab */}
        {activeTab === 'items' && (
          <>
            {filteredItems.length === 0 ? (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
                <div className="text-6xl mb-4">🍽️</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Favorite Items</h3>
                <p className="text-gray-600">Start adding items to your favorites!</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover:shadow-pink-200/50 transition-all group"
                  >
                    <div className="relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <button
                        onClick={() => removeItem(item.id)}
                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-pink-500 hover:text-white transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{item.name}</h3>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-600">{item.vendorName}</span>
                        <span className="px-3 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-semibold">
                          {item.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{item.rating}</span>
                      </div>

                      <div className="text-xs text-gray-500 mb-4">
                        Saved on {new Date(item.savedDate).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-pink-600">ETB {item.price}</span>
                        <button
                          onClick={() => addToCart(item.id)}
                          className="p-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl hover:shadow-lg transition-all"
                        >
                          <ShoppingCart className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20 hover:shadow-pink-200/50 transition-all"
                  >
                    <div className="flex gap-6">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-32 h-32 object-cover rounded-2xl"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-1">{item.name}</h3>
                            <p className="text-gray-600 mb-2">{item.vendorName}</p>
                            <span className="px-3 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-semibold">
                              {item.category}
                            </span>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 hover:bg-pink-100 rounded-xl transition-all"
                          >
                            <Trash2 className="w-5 h-5 text-pink-600" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                              <span className="font-semibold">{item.rating}</span>
                            </div>
                            <span className="text-3xl font-bold text-pink-600">ETB {item.price}</span>
                          </div>
                          <button
                            onClick={() => addToCart(item.id)}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                          >
                            <ShoppingCart className="w-5 h-5" />
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
      </div>
    </div>
  );
}
