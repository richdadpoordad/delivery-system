"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  MapPin,
  Clock,
  AlertCircle,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  pickupLocation: string;
  deliveryLocation: string;
  items: string[];
  itemCount: number;
  status: "picked_up" | "on_route" | "arriving" | "delivered";
  eta: string;
  distance: string;
  instructions: string;
  paymentStatus: "pending" | "completed";
  estimatedPay: number;
}

export default function ActiveDeliveryPage() {
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulated data - replace with API call
    setActiveOrder({
      id: "1",
      orderNumber: "ORD-2024-001234",
      customerName: "John Doe",
      customerPhone: "+1 (555) 123-4567",
      pickupLocation: "123 Market St, Downtown",
      deliveryLocation: "456 Oak Ave, Residential Area",
      items: ["2x Burger Meal", "1x Fries", "1x Soft Drink"],
      itemCount: 4,
      status: "on_route",
      eta: "8 mins",
      distance: "2.3 km",
      instructions: "Ring the bell twice. Leave at door if no answer.",
      paymentStatus: "pending",
      estimatedPay: 45,
    });
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <DriverShell breadcrumb="Active Delivery">
        <div className="animate-pulse text-[#7a1c44]">Loading...</div>
      </DriverShell>
    );
  }

  if (!activeOrder) {
    return (
      <DriverShell breadcrumb="Active Delivery">
        <Link
          href="/dashboard/driver"
          className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-8 text-center">
          <AlertCircle size={48} className="mx-auto text-yellow-400 mb-4" />
          <p className="text-gray-300">No active delivery at the moment</p>
          <Link
            href="/dashboard/driver/requests"
            className="inline-block mt-4 px-4 py-2 bg-[#7a1c44] hover:bg-blue-700 rounded-lg text-white"
          >
            View Requests
          </Link>
        </div>
      </DriverShell>
    );
  }

  const statusConfig = {
    picked_up: {
      label: "Picked Up",
      color: "bg-[#7a1c44]/20 border-blue-500 text-blue-300",
    },
    on_route: {
      label: "On Route",
      color: "bg-purple-600/20 border-purple-500 text-purple-300",
    },
    arriving: {
      label: "Arriving Soon",
      color: "bg-orange-600/20 border-orange-500 text-orange-300",
    },
    delivered: {
      label: "Delivered",
      color: "bg-emerald-600/20 border-emerald-500 text-emerald-300",
    },
  };

  return (
    <DriverShell breadcrumb="Active Delivery">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back to Dashboard
      </Link>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Order Header */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900 mb-2">
                  Order #{activeOrder.orderNumber}
                </h1>
                <p className="text-gray-400">
                  Customer: {activeOrder.customerName}
                </p>
              </div>
              <div
                className={`px-4 py-2 rounded-lg border ${statusConfig[activeOrder.status as keyof typeof statusConfig].color} font-semibold`}
              >
                {
                  statusConfig[activeOrder.status as keyof typeof statusConfig]
                    .label
                }
              </div>
            </div>

            {/* Key Info Cards */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-slate-100/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">ETA</p>
                <p className="text-base font-bold text-slate-900">
                  {activeOrder.eta}
                </p>
              </div>
              <div className="bg-slate-100/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Distance</p>
                <p className="text-base font-bold text-slate-900">
                  {activeOrder.distance}
                </p>
              </div>
              <div className="bg-slate-100/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Pay</p>
                <p className="text-lg font-bold text-emerald-400">
                  ${activeOrder.estimatedPay}
                </p>
              </div>
            </div>
          </div>

          {/* Pickup Location */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-[#7a1c44]" />
              Pickup Location
            </h2>
            <p className="text-gray-300 mb-3">{activeOrder.pickupLocation}</p>
            {activeOrder.status === "picked_up" ||
            activeOrder.status === "on_route" ||
            activeOrder.status === "arriving" ? (
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 size={20} />
                Picked up
              </div>
            ) : (
              <button className="w-full bg-[#7a1c44] hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition">
                Mark as Picked Up
              </button>
            )}
          </div>

          {/* Delivery Location */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-emerald-400" />
              Delivery Location
            </h2>
            <p className="text-gray-300 mb-3">{activeOrder.deliveryLocation}</p>
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-medium transition">
              Mark as Delivered
            </button>
          </div>

          {/* Items */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Items ({activeOrder.itemCount})
            </h2>
            <div className="space-y-2">
              {activeOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 border-b border-slate-200 last:border-0"
                >
                  <span className="text-gray-300">{item}</span>
                  <CheckCircle2 size={18} className="text-emerald-400" />
                </div>
              ))}
            </div>
          </div>

          {/* Special Instructions */}
          {activeOrder.instructions && (
            <div className="bg-[#7a1c44]/10 border border-blue-500/30 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <AlertCircle size={20} className="text-[#7a1c44]" />
                Special Instructions
              </h2>
              <p className="text-gray-300">{activeOrder.instructions}</p>
            </div>
          )}
        </div>

        {/* Right Column - Quick Actions */}
        <div className="space-y-4">
          {/* Customer Contact */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Customer Contact
            </h3>
            <p className="text-gray-400 mb-4">{activeOrder.customerName}</p>
            <div className="space-y-3">
              <a
                href={`tel:${activeOrder.customerPhone}`}
                className="w-full bg-[#7a1c44] hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <Phone size={18} />
                Call
              </a>
              <button className="w-full bg-slate-100 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2">
                <MessageSquare size={18} />
                Message
              </button>
            </div>
          </div>

          {/* Payment Status */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">
              Payment Status
            </h3>
            <div
              className={`p-3 rounded-lg ${activeOrder.paymentStatus === "completed" ? "bg-emerald-600/20 border border-emerald-500 text-emerald-300" : "bg-yellow-600/20 border border-yellow-500 text-yellow-300"}`}
            >
              <p className="font-semibold capitalize">
                {activeOrder.paymentStatus}
              </p>
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-red-600/10 border border-red-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <AlertTriangle size={20} className="text-red-400" />
              Report Issue
            </h3>
            <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition">
              Report Problem
            </button>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}