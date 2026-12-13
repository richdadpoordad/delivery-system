"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Clock,
  DollarSign,
  Star,
  Filter,
  Search,
} from "lucide-react";
import Link from "next/link";

interface CompletedDelivery {
  id: string;
  orderNumber: string;
  date: string;
  time: string;
  from: string;
  to: string;
  distance: string;
  duration: string;
  earning: number;
  rating: number;
  feedback: string;
  status: "completed" | "cancelled";
}

export default function HistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "completed" | "cancelled"
  >("all");
  const [sortBy, setSortBy] = useState<"recent" | "earning" | "distance">(
    "recent",
  );

  const deliveries: CompletedDelivery[] = [
    {
      id: "1",
      orderNumber: "ORD-2024-001234",
      date: "Nov 4, 2024",
      time: "2:30 PM",
      from: "Pizza Palace, Downtown",
      to: "456 Oak Ave, Residential Area",
      distance: "2.3 km",
      duration: "8 mins",
      earning: 45.0,
      rating: 5,
      feedback: "Very quick and friendly!",
      status: "completed",
    },
    {
      id: "2",
      orderNumber: "ORD-2024-001233",
      date: "Nov 4, 2024",
      time: "1:15 PM",
      from: "Burger House, Main St",
      to: "789 Pine Rd, Downtown",
      distance: "1.8 km",
      duration: "6 mins",
      earning: 35.5,
      rating: 4,
      feedback: "Good service",
      status: "completed",
    },
    {
      id: "3",
      orderNumber: "ORD-2024-001232",
      date: "Nov 3, 2024",
      time: "6:45 PM",
      from: "Sushi Restaurant",
      to: "123 Maple Dr, West Side",
      distance: "3.5 km",
      duration: "12 mins",
      earning: 65.0,
      rating: 5,
      feedback: "Perfect delivery!",
      status: "completed",
    },
    {
      id: "4",
      orderNumber: "ORD-2024-001231",
      date: "Nov 3, 2024",
      time: "4:20 PM",
      from: "Coffee Cafe",
      to: "555 Cedar Ln, North",
      distance: "4.2 km",
      duration: "15 mins",
      earning: 55.0,
      rating: 3,
      feedback: "Delivery took longer than expected",
      status: "completed",
    },
    {
      id: "5",
      orderNumber: "ORD-2024-001230",
      date: "Nov 2, 2024",
      time: "11:30 AM",
      from: "Bakery Shop",
      to: "321 Birch St, South",
      distance: "2.1 km",
      duration: "7 mins",
      earning: 40.0,
      rating: 5,
      feedback: "Excellent!",
      status: "completed",
    },
    {
      id: "6",
      orderNumber: "ORD-2024-001229",
      date: "Nov 1, 2024",
      time: "8:00 PM",
      from: "Thai Restaurant",
      to: "999 Oak Ct, East",
      distance: "5.0 km",
      duration: "18 mins",
      earning: 0,
      rating: 0,
      feedback: "Order cancelled by customer",
      status: "cancelled",
    },
  ];

  const filteredDeliveries = deliveries
    .filter((d) => {
      if (filterStatus !== "all" && d.status !== filterStatus) return false;
      if (
        searchQuery &&
        !d.orderNumber.includes(searchQuery) &&
        !d.from.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !d.to.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "recent")
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "earning") return b.earning - a.earning;
      if (sortBy === "distance")
        return parseFloat(b.distance) - parseFloat(a.distance);
      return 0;
    });

  const stats = {
    totalDeliveries: deliveries.filter((d) => d.status === "completed").length,
    totalEarnings: deliveries
      .filter((d) => d.status === "completed")
      .reduce((sum, d) => sum + d.earning, 0),
    averageRating: (
      deliveries
        .filter((d) => d.status === "completed" && d.rating > 0)
        .reduce((sum, d) => sum + d.rating, 0) /
      deliveries.filter((d) => d.status === "completed" && d.rating > 0).length
    ).toFixed(1),
    totalDistance: deliveries
      .filter((d) => d.status === "completed")
      .reduce((sum, d) => sum + parseFloat(d.distance), 0)
      .toFixed(1),
  };

  return (
    <DriverShell breadcrumb="History">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Delivery History</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-2">Total Deliveries</p>
          <p className="text-xl font-bold text-slate-900">
            {stats.totalDeliveries}
          </p>
        </div>
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-2">Total Earnings</p>
          <p className="text-2xl font-bold text-emerald-400">
            ${stats.totalEarnings.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-2">Average Rating</p>
          <p className="text-2xl font-bold text-yellow-400">
            {stats.averageRating} ⭐
          </p>
        </div>
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-2">Total Distance</p>
          <p className="text-2xl font-bold text-[#7a1c44]">
            {stats.totalDistance} km
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by order or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-slate-600 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="bg-slate-100 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-100 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
          >
            <option value="recent">Most Recent</option>
            <option value="earning">Highest Earning</option>
            <option value="distance">Longest Distance</option>
          </select>

          <button className="flex items-center gap-2 justify-center bg-slate-100 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition">
            <Filter size={18} />
            More Filters
          </button>
        </div>
      </div>

      {/* Deliveries List */}
      <div className="space-y-4">
        {filteredDeliveries.length > 0 ? (
          filteredDeliveries.map((delivery) => (
            <div
              key={delivery.id}
              className={`rounded-lg border p-6 transition ${delivery.status === "cancelled" ? "bg-slate-100/20 border-slate-600" : "bg-slate-50 backdrop-blur border-slate-200 hover:bg-slate-100/30"}`}
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Order Info */}
                <div className="col-span-1">
                  <p className="text-xs text-gray-400 mb-1">Order</p>
                  <p className="font-bold text-slate-900">{delivery.orderNumber}</p>
                  <p className="text-sm text-gray-400 mt-2">{delivery.date}</p>
                  <p className="text-sm text-gray-400">{delivery.time}</p>
                </div>

                {/* Route Info */}
                <div className="col-span-1 md:col-span-2">
                  <p className="text-xs text-gray-400 mb-2">Route</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin
                        size={16}
                        className="text-[#7a1c44] mt-1 flex-shrink-0"
                      />
                      <div className="text-sm text-gray-300">
                        <p className="font-medium">{delivery.from}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        size={16}
                        className="text-emerald-400 mt-1 flex-shrink-0"
                      />
                      <div className="text-sm text-gray-300">
                        <p className="font-medium">{delivery.to}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Distance and Duration */}
                <div className="col-span-1">
                  <p className="text-xs text-gray-400 mb-2">Details</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-300">
                        {delivery.distance}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-300">
                        {delivery.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Earnings and Rating */}
                <div className="col-span-1">
                  <p className="text-xs text-gray-400 mb-2">Result</p>
                  {delivery.status === "completed" ? (
                    <>
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign size={18} className="text-emerald-400" />
                        <span className="text-lg font-bold text-emerald-400">
                          ${delivery.earning.toFixed(2)}
                        </span>
                      </div>
                      {delivery.rating > 0 && (
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < delivery.rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-600"
                              }
                            />
                          ))}
                        </div>
                      )}
                      {delivery.feedback && (
                        <p className="text-xs text-gray-400 mt-2">
                          "{delivery.feedback}"
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-gray-400 font-medium">
                      Cancelled
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-12 text-center">
            <p className="text-gray-400">No deliveries found</p>
          </div>
        )}
      </div>
    </DriverShell>
  );
}