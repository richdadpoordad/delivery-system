'use client';

import { useState } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, Eye, Upload, X } from 'lucide-react';
import VendorSidebar from '@/components/dashboard/VendorSidebar';

interface FoodType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  foodType: string;
  image: string;
  stock: number;
  rating: number;
  sales: number;
  status: 'active' | 'inactive';
}

export default function ProductsPage() {
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const foodTypes: FoodType[] = [
    { id: '1', name: 'Burgers', icon: '🍔', color: 'bg-orange-600' },
    { id: '2', name: 'Pizza', icon: '🍕', color: 'bg-red-600' },
    { id: '3', name: 'Sushi', icon: '🍣', color: 'bg-blue-600' },
    { id: '4', name: 'Biryani', icon: '🍚', color: 'bg-yellow-600' },
    { id: '5', name: 'Pasta', icon: '🍝', color: 'bg-amber-600' },
    { id: '6', name: 'Desserts', icon: '🍰', color: 'bg-pink-600' },
    { id: '7', name: 'Beverages', icon: '🥤', color: 'bg-cyan-600' },
    { id: '8', name: 'Salads', icon: '🥗', color: 'bg-green-600' },
  ];

  const products: Product[] = [
    {
      id: '1',
      name: 'Classic Burger',
      description: 'Juicy beef patty with cheese and toppings',
      price: 8.99,
      foodType: 'Burgers',
      image: '🍔',
      stock: 25,
      rating: 4.5,
      sales: 156,
      status: 'active',
    },
    {
      id: '2',
      name: 'Margherita Pizza',
      description: 'Fresh tomato, mozzarella, and basil',
      price: 12.99,
      foodType: 'Pizza',
      image: '🍕',
      stock: 18,
      rating: 4.7,
      sales: 203,
      status: 'active',
    },
    {
      id: '3',
      name: 'California Roll',
      description: 'Crab, avocado, and cucumber',
      price: 9.99,
      foodType: 'Sushi',
      image: '🍣',
      stock: 12,
      rating: 4.6,
      sales: 89,
      status: 'active',
    },
    {
      id: '4',
      name: 'Chicken Biryani',
      description: 'Aromatic rice with tender chicken',
      price: 10.99,
      foodType: 'Biryani',
      image: '🍚',
      stock: 30,
      rating: 4.8,
      sales: 275,
      status: 'active',
    },
    {
      id: '5',
      name: 'Alfredo Pasta',
      description: 'Creamy white sauce with parmesan',
      price: 11.99,
      foodType: 'Pasta',
      image: '🍝',
      stock: 15,
      rating: 4.4,
      sales: 134,
      status: 'active',
    },
    {
      id: '6',
      name: 'Chocolate Cake',
      description: 'Rich chocolate cake with frosting',
      price: 6.99,
      foodType: 'Desserts',
      image: '🍰',
      stock: 20,
      rating: 4.9,
      sales: 189,
      status: 'active',
    },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || p.foodType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Products</h1>
            <p className="text-gray-400">Manage your menu items and inventory</p>
          </div>
          <button
            onClick={() => setShowAddProduct(true)}
            className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition"
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>

        {/* Food Types Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Food Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {foodTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setFilterType(filterType === type.name ? 'all' : type.name)}
                className={`p-4 rounded-lg transition border-2 text-center ${
                  filterType === type.name
                    ? 'border-blue-500 bg-blue-600/20'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <div className="text-4xl mb-2 text-center">{type.icon}</div>
                <p className="text-sm font-medium text-white">{type.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-4 mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition">
            <Filter size={18} />
            Filter
          </button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition">
              {/* Product Image */}
              <div className={`w-full h-48 ${foodTypes.find((t) => t.name === product.foodType)?.color || 'bg-slate-700'} flex items-center justify-center text-7xl`}>
                {product.image}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-blue-400 font-semibold mb-1">{product.foodType}</p>
                    <h3 className="text-lg font-semibold text-white">{product.name}</h3>
                  </div>
                  {product.status === 'active' && <span className="text-xs bg-emerald-600/20 text-emerald-300 px-2 py-1 rounded-full">Active</span>}
                </div>

                <p className="text-sm text-gray-400 mb-3">{product.description}</p>

                {/* Price and Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4 py-3 border-y border-slate-700">
                  <div>
                    <p className="text-xs text-gray-500">Price</p>
                    <p className="text-lg font-bold text-blue-300">${product.price}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Stock</p>
                    <p className="text-lg font-bold text-white">{product.stock}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Rating</p>
                    <p className="text-lg font-bold text-yellow-400">{product.rating} ⭐</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Sales</p>
                    <p className="text-lg font-bold text-white">{product.sales}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition text-sm font-medium">
                    <Edit2 size={16} />
                    Edit
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 py-2 rounded-lg transition text-sm font-medium border border-red-600/30">
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Product Modal */}
        {showAddProduct && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-white">Add New Product</h2>
                <button onClick={() => setShowAddProduct(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              {/* Food Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">Select Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {foodTypes.map((type) => (
                    <button
                      key={type.id}
                      className="p-3 rounded-lg border-2 border-slate-700 hover:border-blue-500 transition text-center"
                    >
                      <div className="text-3xl mb-1">{type.icon}</div>
                      <p className="text-xs text-white">{type.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Details */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Product Name</label>
                  <input type="text" placeholder="e.g., Cheese Burger" className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Description</label>
                  <textarea placeholder="Describe your product..." className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 h-20 resize-none"></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Price ($)</label>
                    <input type="number" placeholder="9.99" step="0.01" className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Stock Quantity</label>
                    <input type="number" placeholder="50" className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>

              {/* Image Upload */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">Product Image</label>
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-blue-500 transition cursor-pointer">
                  <Upload size={32} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-400">Click to upload image</p>
                  <p className="text-xs text-gray-500 mt-1">or drag and drop</p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg transition font-medium"
                >
                  Cancel
                </button>
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium">
                  Add Product
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
