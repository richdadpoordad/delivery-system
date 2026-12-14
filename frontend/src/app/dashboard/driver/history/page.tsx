'use client';

import { useState } from 'react';
import { Package, MapPin, Clock, DollarSign, Star, Calendar, Filter, Search } from 'lucide-react';

export default function DriverHistoryPage() {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const deliveryHistory = [
    {
      id: 'ORD-1156',
      date: '2024-11-04',
      time: '2:45 PM',
      customer: 'Sarah Johnson',
      restaurant: 'Pizza Palace',
      pickup: 'Bole, Addis Ababa',
      delivery: '123 Main St, Apt 4B',
      distance: '3.2 km',
      duration: '18 min',
      earnings: 40,
      tip: 5,
      rating: 5,
      status: 'completed'
    },
    {
      id: 'ORD-1155',
      date: '2024-11-04',
      time: '2:15 PM',
      customer: 'Michael Chen',
      restaurant: 'Burger Joint',
      pickup: 'Kirkos, Addis Ababa',
      delivery: '456 Oak Avenue',
      distance: '1.8 km',
      duration: '12 min',
      earnings: 25,
      tip: 3,
      rating: 5,
      status: 'completed'
    },
    {
      id: 'ORD-1154',
      date: '2024-11-04',
      time: '1:50 PM',
      customer: 'Emily Davis',
      restaurant: 'Sushi House',
      pickup: 'Bole, Addis Ababa',
      delivery: '789 Pine Road',
      distance: '4.5 km',
      duration: '25 min',
      earnings: 45,
      tip: 8,
      rating: 5,
      status: 'completed'
    },
    {
      id: 'ORD-1153',
      date: '2024-11-04',
      time: '1:20 PM',
      customer: 'James Wilson',
      restaurant: 'Pasta Paradise',
      pickup: 'Lideta, Addis Ababa',
      delivery: '321 Elm Street',
      distance: '2.1 km',
      duration: '15 min',
      earnings: 30,
      tip: 4,
      rating: 4,
      status: 'completed'
    },
    {
      id: 'ORD-1152',
      date: '2024-11-03',
      time: '7:30 PM',
      customer: 'Lisa Anderson',
      restaurant: 'Thai Garden',
      pickup: 'Bole, Addis Ababa',
      delivery: '555 Maple Drive',
      distance: '5.2 km',
      duration: '28 min',
      earnings: 50,
      tip: 10,
      rating: 5,
      status: 'completed'
    },
    {
      id: 'ORD-1151',
      date: '2024-11-03',
      time: '6:45 PM',
      customer: 'David Brown',
      restaurant: 'Mexican Fiesta',
      pickup: 'Kirkos, Addis Ababa',
      delivery: '888 Cedar Lane',
      distance: '3.8 km',
      duration: '20 min',
      earnings: 42,
      tip: 6,
      rating: 5,
      status: 'completed'
    }
  ];

  const filteredHistory = deliveryHistory.filter(delivery => {
    const matchesSearch = delivery.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         delivery.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         delivery.restaurant.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    return matchesSearch && delivery.status === filter;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery History</h1>
          <p className="text-gray-600">View all your past deliveries</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 rounded-lg p-3">
                <Package className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">1,248</div>
            <div className="text-gray-600 text-sm">Total Deliveries</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-teal-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-teal-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">18 min</div>
            <div className="text-gray-600 text-sm">Avg Delivery Time</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-cyan-100 rounded-lg p-3">
                <Star className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">4.9</div>
            <div className="text-gray-600 text-sm">Average Rating</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 rounded-lg p-3">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">45,600 ETB</div>
            <div className="text-emerald-100 text-sm">Total Earned</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by order ID, customer, or restaurant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {/* Filters */}
            <div className="flex space-x-3">
              {['all', 'completed', 'cancelled'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    filter === f
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* History List */}
        <div className="space-y-4">
          {filteredHistory.map((delivery) => (
            <div key={delivery.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                {/* Left Section */}
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl p-3">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-lg">{delivery.id}</div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {delivery.date}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {delivery.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Pickup */}
                    <div className="flex items-start space-x-3">
                      <div className="bg-blue-100 rounded-lg p-2">
                        <Package className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Pickup from</div>
                        <div className="font-semibold text-gray-900">{delivery.restaurant}</div>
                        <div className="text-sm text-gray-600">{delivery.pickup}</div>
                      </div>
                    </div>

                    {/* Delivery */}
                    <div className="flex items-start space-x-3">
                      <div className="bg-red-100 rounded-lg p-2">
                        <MapPin className="w-4 h-4 text-red-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Delivered to</div>
                        <div className="font-semibold text-gray-900">{delivery.customer}</div>
                        <div className="text-sm text-gray-600">{delivery.delivery}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section */}
                <div className="lg:text-right space-y-3">
                  {/* Earnings */}
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4">
                    <div className="text-sm text-gray-600 mb-1">Total Earnings</div>
                    <div className="text-2xl font-bold text-emerald-600">
                      {delivery.earnings + delivery.tip} ETB
                    </div>
                    <div className="text-xs text-gray-600">
                      Base: {delivery.earnings} ETB + Tip: {delivery.tip} ETB
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex lg:justify-end space-x-4">
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Distance</div>
                      <div className="font-semibold text-gray-900">{delivery.distance}</div>
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Duration</div>
                      <div className="font-semibold text-gray-900">{delivery.duration}</div>
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Rating</div>
                      <div className="font-semibold text-gray-900 flex items-center">
                        {delivery.rating} <Star className="w-4 h-4 text-yellow-400 ml-1 fill-current" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        {filteredHistory.length >= 6 && (
          <div className="text-center mt-8">
            <button className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
