"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

interface VendorItem {
  id: string;
  userId: string;
  storeName: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  phone?: string;
  email?: string;
  category?: string;
  address?: string;
  city: string;
  latitude?: number;
  longitude?: number;
  deliveryRadius?: number;
  minOrderAmount: number;
  deliveryFee: number;
  avgPrepTime: number;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  isVerified: boolean;
  isFeatured: boolean;
  openingHours?: any;
  createdAt: string;
  updatedAt: string;
  // Additional stats
  totalOrders?: number;
  totalRevenue?: number;
  productsCount?: number;
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [cityFilter, setCityFilter] = useState<string>("ALL");

  // Modal states
  const [selectedVendor, setSelectedVendor] = useState<VendorItem | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Edit Form State
  const [editData, setEditData] = useState({
    commissionRate: 15,
    isFeatured: false,
    isVerified: false,
    deliveryFee: 0,
    minOrderAmount: 0,
  });

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadVendors = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/vendors", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setVendors(data.data?.vendors || data.vendors || []);
      } else {
        showToast("Failed to load vendors", "error");
      }
    } catch (err: any) {
      console.error("Failed to load vendors:", err);
      showToast("Network error loading vendors", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        v.storeName.toLowerCase().includes(q) ||
        (v.email && v.email.toLowerCase().includes(q)) ||
        (v.phone && v.phone.includes(q)) ||
        (v.address && v.address.toLowerCase().includes(q)) ||
        (v.category && v.category.toLowerCase().includes(q));

      const matchesCategory =
        categoryFilter === "ALL" ||
        (v.category && v.category.toLowerCase() === categoryFilter.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "OPEN" && v.isOpen) ||
        (statusFilter === "CLOSED" && !v.isOpen) ||
        (statusFilter === "VERIFIED" && v.isVerified) ||
        (statusFilter === "UNVERIFIED" && !v.isVerified);

      const matchesCity =
        cityFilter === "ALL" || v.city.toLowerCase() === cityFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus && matchesCity;
    });
  }, [vendors, searchQuery, categoryFilter, statusFilter, cityFilter]);

  async function handleToggleVendorStatus(vendor: VendorItem, field: "isOpen" | "isVerified") {
    const newValue = !vendor[field];
    try {
      const res = await fetch(`/api/admin/vendors/${vendor.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          [field]: newValue,
          reason: `Admin ${field === 'isOpen' ? (newValue ? 'opened' : 'closed') : (newValue ? 'verified' : 'unverified')} vendor`
        }),
      });
      if (res.ok) {
        setVendors((prev) =>
          prev.map((v) =>
            v.id === vendor.id ? { ...v, [field]: newValue } : v
          )
        );
        if (selectedVendor?.id === vendor.id) {
          setSelectedVendor((p) => (p ? { ...p, [field]: newValue } : null));
        }
        showToast(
          `${vendor.storeName} ${field === 'isOpen' ? (newValue ? 'opened' : 'closed') : (newValue ? 'verified' : 'unverified')}`
        );
      } else {
        showToast(`Failed to update vendor status`, "error");
      }
    } catch (err) {
      showToast("Network error updating vendor", "error");
    }
  }

  async function handleToggleFeatured(vendor: VendorItem) {
    const newValue = !vendor.isFeatured;
    try {
      const res = await fetch(`/api/admin/vendors/${vendor.id}/featured`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isFeatured: newValue }),
      });
      if (res.ok) {
        setVendors((prev) =>
          prev.map((v) =>
            v.id === vendor.id ? { ...v, isFeatured: newValue } : v
          )
        );
        if (selectedVendor?.id === vendor.id) {
          setSelectedVendor((p) => (p ? { ...p, isFeatured: newValue } : null));
        }
        showToast(
          `${vendor.storeName} ${newValue ? "marked as featured" : "removed from featured"}`
        );
      } else {
        showToast("Failed to update featured status", "error");
      }
    } catch (err) {
      showToast("Network error updating featured status", "error");
    }
  }

  async function handleUpdateCommission(vendor: VendorItem) {
    try {
      const res = await fetch(`/api/admin/vendors/${vendor.id}/commission`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ commissionRate: editData.commissionRate }),
      });
      if (res.ok) {
        showToast(`Commission rate updated for ${vendor.storeName}`);
        setShowEditModal(false);
        loadVendors();
      } else {
        showToast("Failed to update commission rate", "error");
      }
    } catch (err) {
      showToast("Network error updating commission", "error");
    }
  }

  function openDetailsModal(vendor: VendorItem) {
    setSelectedVendor(vendor);
    setShowDetailsModal(true);
  }

  function openEditModal(vendor: VendorItem) {
    setSelectedVendor(vendor);
    setEditData({
      commissionRate: 15,
      isFeatured: vendor.isFeatured,
      isVerified: vendor.isVerified,
      deliveryFee: vendor.deliveryFee,
      minOrderAmount: vendor.minOrderAmount,
    });
    setShowEditModal(true);
  }

  // Extract unique categories and cities for filters
  const categories = useMemo(() => {
    const cats = new Set(vendors.map((v) => v.category).filter(Boolean));
    return Array.from(cats);
  }, [vendors]);

  const cities = useMemo(() => {
    const citySet = new Set(vendors.map((v) => v.city));
    return Array.from(citySet);
  }, [vendors]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-semibold border backdrop-blur-md transition-all animate-bounce ${
            toastMessage.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
              : "bg-rose-950/90 border-rose-500/50 text-rose-200"
          }`}
        >
          <span>{toastMessage.type === "success" ? "âœ…" : "âš ï¸"}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-lg text-white shadow-md">
                ðŸª
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  Vendors &{" "}
                  <span className="text-purple-600 font-bold">Shops</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Manage all vendor stores and partnerships
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadVendors}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all shadow-sm active:scale-95"
            >
              <span className={`text-sm ${refreshing ? "animate-spin" : ""}`}>
                ðŸ”„
              </span>
              <span className="hidden md:inline">
                {refreshing ? "Syncingâ€¦" : "Refresh"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading vendors...
            </p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl">
                    ðŸª
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {vendors.length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Total Vendors
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-xl">
                    âœ…
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {vendors.filter((v) => v.isVerified).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Verified
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-xl">
                    ðŸŸ¢
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {vendors.filter((v) => v.isOpen).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Currently Open
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-xl">
                    â­
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {vendors.filter((v) => v.isFeatured).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Featured
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Search Vendors
                  </label>
                  <input
                    type="text"
                    placeholder="Search by name, category, location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="ALL">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="ALL">All Status</option>
                    <option value="OPEN">Open</option>
                    <option value="CLOSED">Closed</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="UNVERIFIED">Unverified</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Vendors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                >
                  {/* Vendor Header */}
                  <div className="relative h-32 bg-gradient-to-br from-purple-500 to-pink-500">
                    {vendor.coverUrl ? (
                      <img loading="lazy" decoding="async"
                        src={vendor.coverUrl}
                        alt={vendor.storeName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-4xl">
                        ðŸª
                      </div>
                    )}
                    {/* Status Badges */}
                    <div className="absolute top-2 right-2 flex gap-2">
                      {vendor.isFeatured && (
                        <span className="px-2 py-1 rounded-lg bg-amber-500 text-white text-xs font-bold">
                          â­ Featured
                        </span>
                      )}
                      {vendor.isVerified && (
                        <span className="px-2 py-1 rounded-lg bg-blue-500 text-white text-xs font-bold">
                          âœ“ Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Vendor Body */}
                  <div className="p-5 space-y-4">
                    {/* Logo & Name */}
                    <div className="flex items-start gap-3 -mt-10">
                      <div className="w-16 h-16 rounded-2xl bg-white border-4 border-white shadow-lg flex items-center justify-center text-2xl flex-shrink-0">
                        {vendor.logoUrl ? (
                          <img loading="lazy" decoding="async"
                            src={vendor.logoUrl}
                            alt={vendor.storeName}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          vendor.storeName[0]
                        )}
                      </div>
                      <div className="flex-1 pt-2">
                        <h3 className="font-bold text-slate-900 text-lg leading-tight">
                          {vendor.storeName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {vendor.category || "General"}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    {vendor.description && (
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {vendor.description}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-3 py-3 border-t border-b border-slate-100">
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-900">
                          {vendor.rating.toFixed(1)}
                        </div>
                        <div className="text-xs text-slate-500">Rating</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-900">
                          {vendor.reviewCount}
                        </div>
                        <div className="text-xs text-slate-500">Reviews</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-900">
                          {vendor.productsCount || 0}
                        </div>
                        <div className="text-xs text-slate-500">Products</div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span>ðŸ“</span>
                        <span>{vendor.address || vendor.city}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <span>ðŸšš</span>
                        <span>ETB {vendor.deliveryFee} delivery fee</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <span>â±ï¸</span>
                        <span>{vendor.avgPrepTime} min prep time</span>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex-1 text-center py-2 rounded-lg text-xs font-bold ${
                          vendor.isOpen
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {vendor.isOpen ? "ðŸŸ¢ Open" : "ðŸ”´ Closed"}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => openDetailsModal(vendor)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
                      >
                        ðŸ‘ï¸ View Details
                      </button>
                      <button
                        onClick={() => openEditModal(vendor)}
                        className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all"
                      >
                        âš™ï¸ Manage
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredVendors.length === 0 && (
              <div className="py-24 text-center">
                <div className="text-6xl mb-4">ðŸª</div>
                <p className="text-slate-600 font-semibold">
                  No vendors found matching your filters
                </p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Vendor Details Modal */}
      {showDetailsModal && selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 my-8">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                Vendor Details
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                âœ•
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Cover & Logo */}
              <div className="relative">
                <div className="h-40 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 overflow-hidden">
                  {selectedVendor.coverUrl && (
                    <img loading="lazy" decoding="async"
                      src={selectedVendor.coverUrl}
                      alt={selectedVendor.storeName}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="absolute -bottom-8 left-6">
                  <div className="w-20 h-20 rounded-2xl bg-white border-4 border-white shadow-lg flex items-center justify-center text-3xl">
                    {selectedVendor.logoUrl ? (
                      <img loading="lazy" decoding="async"
                        src={selectedVendor.logoUrl}
                        alt={selectedVendor.storeName}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      selectedVendor.storeName[0]
                    )}
                  </div>
                </div>
              </div>

              {/* Vendor Info */}
              <div className="pt-6 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {selectedVendor.storeName}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {selectedVendor.category || "General"} â€¢ {selectedVendor.city}
                  </p>
                </div>

                {selectedVendor.description && (
                  <p className="text-slate-600">{selectedVendor.description}</p>
                )}

                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">
                      Email
                    </div>
                    <div className="text-slate-900">{selectedVendor.email || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">
                      Phone
                    </div>
                    <div className="text-slate-900">{selectedVendor.phone || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">
                      Address
                    </div>
                    <div className="text-slate-900">
                      {selectedVendor.address || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">
                      Delivery Radius
                    </div>
                    <div className="text-slate-900">
                      {selectedVendor.deliveryRadius} km
                    </div>
                  </div>
                </div>

                {/* Business Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-xl bg-slate-50">
                    <div className="text-2xl font-bold text-slate-900">
                      {selectedVendor.rating.toFixed(1)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Rating</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-slate-50">
                    <div className="text-2xl font-bold text-slate-900">
                      {selectedVendor.reviewCount}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Reviews</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-slate-50">
                    <div className="text-2xl font-bold text-slate-900">
                      ETB {selectedVendor.deliveryFee}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Delivery Fee</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-slate-50">
                    <div className="text-2xl font-bold text-slate-900">
                      {selectedVendor.avgPrepTime}m
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Prep Time</div>
                  </div>
                </div>

                {/* Status Toggles */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                    <div>
                      <div className="font-semibold text-slate-900">Store Status</div>
                      <div className="text-xs text-slate-500">
                        {selectedVendor.isOpen ? "Currently open for orders" : "Currently closed"}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        handleToggleVendorStatus(selectedVendor, "isOpen")
                      }
                      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                        selectedVendor.isOpen
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {selectedVendor.isOpen ? "ðŸŸ¢ Open" : "ðŸ”´ Closed"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                    <div>
                      <div className="font-semibold text-slate-900">
                        Verification Status
                      </div>
                      <div className="text-xs text-slate-500">
                        {selectedVendor.isVerified
                          ? "Verified vendor"
                          : "Pending verification"}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        handleToggleVendorStatus(selectedVendor, "isVerified")
                      }
                      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                        selectedVendor.isVerified
                          ? "bg-blue-600 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {selectedVendor.isVerified ? "âœ“ Verified" : "â³ Unverified"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                    <div>
                      <div className="font-semibold text-slate-900">Featured Status</div>
                      <div className="text-xs text-slate-500">
                        {selectedVendor.isFeatured
                          ? "Shown in featured section"
                          : "Not featured"}
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleFeatured(selectedVendor)}
                      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                        selectedVendor.isFeatured
                          ? "bg-amber-500 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {selectedVendor.isFeatured ? "â­ Featured" : "â˜† Not Featured"}
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      openEditModal(selectedVendor);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all"
                  >
                    âš™ï¸ Edit Settings
                  </button>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Vendor Modal */}
      {showEditModal && selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Manage Vendor Settings
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                âœ•
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900 mb-3">
                  {selectedVendor.storeName}
                </div>
                <div className="text-sm text-slate-600">
                  {selectedVendor.category} â€¢ {selectedVendor.city}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Commission Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={editData.commissionRate}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      commissionRate: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-slate-500 mt-2">
                  Platform commission on orders from this vendor
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateCommission(selectedVendor)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
