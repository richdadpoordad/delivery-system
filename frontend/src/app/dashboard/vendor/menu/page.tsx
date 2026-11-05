'use client';

import { useState } from 'react';
import { Plus, GripVertical, Eye, Edit2, Trash2, X, Upload, ArrowUp, ArrowDown } from 'lucide-react';
import VendorSidebar from '@/components/dashboard/VendorSidebar';

interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  image: string;
  icon: string;
  isVeg: boolean;
  spicy: number;
  position: number;
}

export default function MenuPage() {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'burgers', name: 'Burgers', icon: '🍔', count: 8 },
    { id: 'pizza', name: 'Pizza', icon: '🍕', count: 5 },
    { id: 'sushi', name: 'Sushi', icon: '🍣', count: 6 },
    { id: 'biryani', name: 'Biryani', icon: '🍚', count: 4 },
    { id: 'pasta', name: 'Pasta', icon: '🍝', count: 5 },
    { id: 'desserts', name: 'Desserts', icon: '🍰', count: 6 },
    { id: 'drinks', name: 'Drinks', icon: '🥤', count: 8 },
    { id: 'salads', name: 'Salads', icon: '🥗', count: 4 },
  ];

  const menuItems: MenuItem[] = [
    {
      id: '1',
      category: 'burgers',
      name: 'Classic Burger',
      description: 'Beef patty with lettuce, tomato, onion',
      price: 8.99,
      image: '🍔',
      icon: '🍔',
      isVeg: false,
      spicy: 0,
      position: 1,
    },
    {
      id: '2',
      category: 'burgers',
      name: 'Cheese Burger',
      description: 'Double cheese with special sauce',
      price: 9.99,
      image: '🍔',
      icon: '🍔',
      isVeg: false,
      spicy: 0,
      position: 2,
    },
    {
      id: '3',
      category: 'pizza',
      name: 'Margherita',
      description: 'Classic tomato, mozzarella, basil',
      price: 12.99,
      image: '🍕',
      icon: '🍕',
      isVeg: true,
      spicy: 1,
      position: 1,
    },
    {
      id: '4',
      category: 'pizza',
      name: 'Pepperoni',
      description: 'Loaded with pepperoni slices',
      price: 13.99,
      image: '🍕',
      icon: '🍕',
      isVeg: false,
      spicy: 2,
      position: 2,
    },
    {
      id: '5',
      category: 'sushi',
      name: 'California Roll',
      description: 'Crab, avocado, cucumber inside',
      price: 9.99,
      image: '🍣',
      icon: '🍣',
      isVeg: false,
      spicy: 0,
      position: 1,
    },
    {
      id: '6',
      category: 'biryani',
      name: 'Chicken Biryani',
      description: 'Fragrant basmati rice with spices',
      price: 10.99,
      image: '🍚',
      icon: '🍚',
      isVeg: false,
      spicy: 3,
      position: 1,
    },
  ];

  const filteredItems = selectedCategory === 'all' ? menuItems : menuItems.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Menu Management</h1>
            <p className="text-gray-400">Organize and display your menu items</p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2"
            >
              {viewMode === 'grid' ? '📋' : '📊'} {viewMode === 'grid' ? 'List' : 'Grid'}
            </button>
            <button
              onClick={() => setShowAddMenu(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition font-medium flex items-center gap-2"
            >
              <Plus size={20} />
              Add Item
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`p-4 rounded-lg border-2 transition text-center ${
                selectedCategory === 'all' ? 'border-blue-500 bg-blue-600/20' : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
            >
              <div className="text-4xl mb-2">📋</div>
              <p className="text-sm font-medium text-white">All Items</p>
              <p className="text-xs text-gray-400 mt-1">46</p>
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-4 rounded-lg border-2 transition text-center ${
                  selectedCategory === cat.id ? 'border-blue-500 bg-blue-600/20' : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <div className="text-4xl mb-2">{cat.icon}</div>
                <p className="text-sm font-medium text-white">{cat.name}</p>
                <p className="text-xs text-gray-400 mt-1">{cat.count}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition">
                {/* Image */}
                <div className="w-full h-48 bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-7xl relative">
                  {item.image}
                  <div className="absolute top-2 right-2 flex gap-1">
                    {item.isVeg && <span className="bg-emerald-600 text-white text-xs px-2 py-1 rounded-full">🌱 Veg</span>}
                    {item.spicy > 0 && <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">{'🌶️'.repeat(item.spicy)}</span>}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-white mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">{item.description}</p>

                  <div className="flex items-center justify-between mb-4 py-3 border-t border-b border-slate-700">
                    <p className="text-2xl font-bold text-blue-300">${item.price}</p>
                    <p className="text-xs text-gray-500">Position: {item.position}</p>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition text-sm">
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition text-sm">
                      <ArrowUp size={16} />
                      Move
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 py-2 rounded-lg transition text-sm border border-red-600/30">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-700/30">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300"></th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Item</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Category</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-300">Price</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">Type</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">Spicy</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-700/20 transition">
                    <td className="px-4 py-3 cursor-grab">
                      <GripVertical size={16} className="text-gray-500" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{item.icon}</span>
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-xs text-gray-400">{item.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-300">{item.category.charAt(0).toUpperCase() + item.category.slice(1)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <p className="text-lg font-bold text-blue-300">${item.price}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs">{item.isVeg ? '🌱' : '🍖'}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs">{item.spicy > 0 ? '🌶️'.repeat(item.spicy) : '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition text-gray-300">
                          <Edit2 size={16} />
                        </button>
                        <button className="p-2 bg-red-600/10 hover:bg-red-600/20 rounded-lg transition text-red-400 border border-red-600/30">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Menu Modal */}
        {showAddMenu && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-white">Add Menu Item</h2>
                <button onClick={() => setShowAddMenu(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              {/* Category Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      className="p-3 rounded-lg border-2 border-slate-700 hover:border-blue-500 transition text-center"
                    >
                      <div className="text-3xl mb-1">{cat.icon}</div>
                      <p className="text-xs text-white">{cat.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Item Details */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Item Name</label>
                  <input type="text" placeholder="e.g., Veggie Burger" className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Description</label>
                  <textarea placeholder="Describe your item..." className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 h-20 resize-none"></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Price</label>
                    <input type="number" placeholder="9.99" step="0.01" className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Spice Level</label>
                    <select className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500">
                      <option>Not Spicy 🟢</option>
                      <option>Mild 🟡</option>
                      <option>Medium 🟠</option>
                      <option>Hot 🔴</option>
                      <option>Very Hot 🌶️</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input type="checkbox" className="w-4 h-4" />
                    <span>Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input type="checkbox" className="w-4 h-4" />
                    <span>Vegan</span>
                  </label>
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input type="checkbox" className="w-4 h-4" />
                    <span>Gluten-Free</span>
                  </label>
                </div>
              </div>

              {/* Image Upload */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">Item Image</label>
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-blue-500 transition cursor-pointer">
                  <Upload size={32} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-400">Click to upload image</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, WebP - Max 5MB</p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddMenu(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg transition font-medium"
                >
                  Cancel
                </button>
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium">
                  Add Item
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
