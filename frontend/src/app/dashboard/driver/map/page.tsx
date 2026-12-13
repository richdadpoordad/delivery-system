"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  MapPin,
  Navigation,
  Zap,
  Phone,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";

interface RoutePoint {
  id: string;
  type: "pickup" | "delivery";
  name: string;
  address: string;
  lat: number;
  lng: number;
  completed: boolean;
}

interface RouteInfo {
  distance: string;
  duration: string;
  trafficCondition: "clear" | "moderate" | "heavy";
}

export default function MapPage() {
  const [routePoints, setRoutePoints] = useState<RoutePoint[]>([
    {
      id: "1",
      type: "pickup",
      name: "Restaurant",
      address: "123 Market St, Downtown",
      lat: 40.7128,
      lng: -74.006,
      completed: true,
    },
    {
      id: "2",
      type: "delivery",
      name: "Customer Home",
      address: "456 Oak Ave, Residential Area",
      lat: 40.758,
      lng: -73.9855,
      completed: false,
    },
  ]);

  const [routeInfo, setRouteInfo] = useState<RouteInfo>({
    distance: "2.3 km",
    duration: "8 mins",
    trafficCondition: "moderate",
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulated load
    setTimeout(() => setIsLoading(false), 1000);
  }, []);

  if (isLoading) {
    return (
      <DriverShell breadcrumb="Map">
        <div className="animate-pulse text-[#7a1c44]">Loading map...</div>
      </DriverShell>
    );
  }

  const trafficColors = {
    clear: "text-emerald-400 bg-emerald-600/20",
    moderate: "text-yellow-400 bg-yellow-600/20",
    heavy: "text-red-400 bg-red-600/20",
  };

  return (
    <DriverShell breadcrumb="Map">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg overflow-hidden h-[500px] md:h-[600px] relative">
            {/* Placeholder for actual map integration (Google Maps, Mapbox, etc.) */}
            <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center relative">
              <div className="text-center">
                <Navigation
                  size={48}
                  className="mx-auto text-[#7a1c44] mb-4 animate-pulse"
                />
                <p className="text-gray-400">
                  Map integration with route optimization
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Connect to Google Maps or Mapbox API
                </p>
              </div>

              {/* Route Points Overlay */}
              <div className="absolute top-4 left-4 space-y-2 z-10">
                {routePoints.map((point, idx) => (
                  <div
                    key={point.id}
                    className={`px-3 py-2 rounded-lg backdrop-blur border text-sm font-medium ${
                      point.completed
                        ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                        : "bg-[#7a1c44]/20 border-blue-500 text-blue-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{idx + 1}.</span>
                      <div>
                        <p className="font-semibold capitalize">{point.type}</p>
                        <p className="text-xs">{point.name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Center Location Button */}
              <button className="absolute bottom-4 right-4 bg-[#7a1c44] hover:bg-blue-700 text-white p-3 rounded-lg transition shadow-lg">
                <Navigation size={20} />
              </button>
            </div>
          </div>

          {/* Route Stats */}
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-400 mb-2">Distance</p>
              <p className="text-xl font-bold text-slate-900">
                {routeInfo.distance}
              </p>
            </div>
            <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-400 mb-2">Duration</p>
              <p className="text-xl font-bold text-slate-900">
                {routeInfo.duration}
              </p>
            </div>
            <div
              className={`bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 text-center ${trafficColors[routeInfo.trafficCondition]}`}
            >
              <p className="text-xs mb-2 opacity-80">Traffic</p>
              <p className="text-lg font-bold capitalize">
                {routeInfo.trafficCondition}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar - Route Details */}
        <div className="space-y-4">
          {/* Route Points List */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Route Points
            </h2>
            <div className="space-y-3">
              {routePoints.map((point, idx) => (
                <div
                  key={point.id}
                  className={`p-4 rounded-lg border transition cursor-pointer ${
                    point.completed
                      ? "bg-emerald-600/10 border-emerald-500/30"
                      : "bg-[#7a1c44]/10 border-blue-500/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${point.completed ? "bg-emerald-600 text-white" : "bg-[#7a1c44] text-white"}`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 capitalize">
                        {point.type}
                      </p>
                      <p className="text-sm text-gray-400">{point.name}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {point.address}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Options */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Navigation
            </h3>
            <div className="space-y-3">
              <button className="w-full bg-[#7a1c44] hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2">
                <Zap size={18} />
                Start Navigation
              </button>
              <button className="w-full bg-slate-100 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition">
                Optimize Route
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <button className="w-full bg-[#7a1c44] hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition flex items-center justify-center gap-2">
                <Phone size={16} />
                Call Customer
              </button>
              <button className="w-full bg-slate-100 hover:bg-slate-600 text-white py-2 rounded-lg font-medium transition flex items-center justify-center gap-2">
                <MessageSquare size={16} />
                Message
              </button>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}