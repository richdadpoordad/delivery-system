"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

interface ProductItem {
  id: string;
  vendorId: string;
  categoryId?: string;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  imageUrl?: string;
  imageUrls: string[];
  tags: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  orderCount: number;
  sortOrder: number;
  stock: number;
  reservedStock: number;
  createdAt: string;
  updatedAt: string;
  // Related data
  vendor?: {
    id: string;
    storeName: string;
  };
  category?: {
    id: string;
    name: string;
  };
  // Admin flags
  isFlagged?: boolean;
  flagReason?: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [vendorFilter, setVendorFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("ALL");

  // Modal states
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [allVendors, setAllVendors] = useState<Array<{ id: string; storeName: string }>>([]);
  const [newProduct, setNewProduct] = useState({
    vendorId: "",
    name: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "0",
  });

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadProducts = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/products", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.data?.products || data.products || []);
      } else {
        showToast("Failed to load products", "error");
      }
    } catch (err: any) {
      console.error("Failed to load products:", err);
      showToast("Network error loading products", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    fetch("/api/admin/vendors", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : Promise.resolve({})))
      .then((d) =>
        setAllVendors(
          (d.vendors || d.data || []).map((v: any) => ({
            id: v.id,
            storeName: v.storeName || v.name || v.email || 'Vendor',
          })),
        ),
      )
      .catch(() => setAllVendors([]));
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        (p.vendor?.storeName && p.vendor.storeName.toLowerCase().includes(q));

      const matchesVendor =
        vendorFilter === "ALL" ||
        (p.vendor && p.vendor.id === vendorFilter);

      const matchesCategory =
        categoryFilter === "ALL" ||
        (p.category && p.category.id === categoryFilter);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "FEATURED" && p.isFeatured) ||
        (statusFilter === "FLAGGED" && p.isFlagged) ||
        (statusFilter === "POPULAR" && p.orderCount > 50);

      const matchesAvailability =
        availabilityFilter === "ALL" ||
        (availabilityFilter === "AVAILABLE" && p.isAvailable) ||
        (availabilityFilter === "UNAVAILABLE" && !p.isAvailable) ||
        (availabilityFilter === "LOW_STOCK" && p.stock > 0 && p.stock < 10) ||
        (availabilityFilter === "OUT_OF_STOCK" && p.stock === 0);

      return matchesSearch && matchesVendor && matchesCategory && matchesStatus && matchesAvailability;
    });
  }, [products, searchQuery, vendorFilter, categoryFilter, statusFilter, availabilityFilter]);

  async function handleToggleAvailability(product: ProductItem) {
    const newValue = !product.isAvailable;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isAvailable: newValue }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, isAvailable: newValue } : p
          )
        );
        if (selectedProduct?.id === product.id) {
          setSelectedProduct((p) => (p ? { ...p, isAvailable: newValue } : null));
        }
        showToast(
          `${product.name} ${newValue ? "made available" : "made unavailable"}`
        );
      } else {
        showToast("Failed to update product availability", "error");
      }
    } catch (err) {
      showToast("Network error updating product", "error");
    }
  }

  async function handleApproveProduct(product: ProductItem) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}/approve`, {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, isFlagged: false, flagReason: undefined } : p
          )
        );
        if (selectedProduct?.id === product.id) {
          setSelectedProduct((p) => (p ? { ...p, isFlagged: false, flagReason: undefined } : null));
        }
        showToast(`${product.name} approved`);
      } else {
        showToast("Failed to approve product", "error");
      }
    } catch (err) {
      showToast("Network error approving product", "error");
    }
  }

  async function handleFlagProduct(product: ProductItem) {
    if (!flagReason.trim()) {
      showToast("Please provide a reason for flagging", "error");
      return;
    }
    try {
      const res = await fetch(`/api/admin/products/${product.id}/flag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason: flagReason }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, isFlagged: true, flagReason } : p
          )
        );
        if (selectedProduct?.id === product.id) {
          setSelectedProduct((p) => (p ? { ...p, isFlagged: true, flagReason } : null));
        }
        showToast(`${product.name} flagged for review`);
        setShowFlagModal(false);
        setFlagReason("");
      } else {
        showToast("Failed to flag product", "error");
      }
    } catch (err) {
      showToast("Network error flagging product", "error");
    }
  }

  async function handleDeleteProduct(product: ProductItem) {
    if (
      !window.confirm(
        `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        if (selectedProduct?.id === product.id) {
          setSelectedProduct(null);
          setShowDetailsModal(false);
        }
        showToast(`${product.name} deleted successfully`);
      } else {
        showToast("Failed to delete product", "error");
      }
    } catch (err) {
      showToast("Network error deleting product", "error");
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProduct.vendorId || !newProduct.name.trim() || !newProduct.price) {
      showToast("Vendor, name and price are required", "error");
      return;
    }
    setSavingProduct(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          vendorId: newProduct.vendorId,
          name: newProduct.name.trim(),
          description: newProduct.description.trim() || undefined,
          price: Number(newProduct.price),
          categoryId: newProduct.categoryId || undefined,
          stock: Number(newProduct.stock) || 0,
          isAvailable: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || data.message || "Failed to create product", "error");
        return;
      }
      showToast(`${newProduct.name} created successfully`);
      setShowAddProduct(false);
      setNewProduct({ vendorId: "", name: "", description: "", price: "", categoryId: "", stock: "0" });
      await loadProducts();
    } catch {
      showToast("Network error creating product", "error");
    } finally {
      setSavingProduct(false);
    }
  }

  function openDetailsModal(product: ProductItem) {
    setSelectedProduct(product);
    setShowDetailsModal(true);
  }

  function openFlagModal(product: ProductItem) {
    setSelectedProduct(product);
    setShowFlagModal(true);
  }

  // Extract unique vendors and categories for filters
  const vendors = useMemo(() => {
    const vendorMap = new Map();
    products.forEach((p) => {
      if (p.vendor) {
        vendorMap.set(p.vendor.id, p.vendor.storeName);
      }
    });
    return Array.from(vendorMap.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  const categories = useMemo(() => {
    const categoryMap = new Map();
    products.forEach((p) => {
      if (p.category) {
        categoryMap.set(p.category.id, p.category.name);
      }
    });
    return Array.from(categoryMap.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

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
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center text-lg text-white shadow-md">
                ðŸ“¦
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  Product{" "}
                  <span className="text-orange-600 font-bold">Catalog</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Manage all products across vendors
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowAddProduct(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <span>âž•</span>
              <span>Add Product</span>
            </button>
            <button
              onClick={loadProducts}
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
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading products...
            </p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-xl">
                    ðŸ“¦
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {products.length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Total Products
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
                      {products.filter((p) => p.isAvailable).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Available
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
                      {products.filter((p) => p.isFeatured).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Featured
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-xl">
                    ðŸš«
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {products.filter((p) => p.stock === 0).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Out of Stock
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-xl">
                    ðŸš©
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {products.filter((p) => p.isFlagged).length}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Flagged
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Search Products
                  </label>
                  <input
                    type="text"
                    placeholder="Search by name, description, tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Vendor
                  </label>
                  <select
                    value={vendorFilter}
                    onChange={(e) => setVendorFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Vendors</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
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
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Status</option>
                    <option value="FEATURED">Featured</option>
                    <option value="FLAGGED">Flagged</option>
                    <option value="POPULAR">Popular</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Availability
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "ALL", label: "All" },
                    { value: "AVAILABLE", label: "Available" },
                    { value: "UNAVAILABLE", label: "Unavailable" },
                    { value: "LOW_STOCK", label: "Low Stock" },
                    { value: "OUT_OF_STOCK", label: "Out of Stock" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setAvailabilityFilter(option.value)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        availabilityFilter === option.value
                          ? "bg-orange-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Products Table */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  All Products ({filteredProducts.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Product
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Vendor
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Price
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Stock
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Orders
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Status
                      </th>
                      <th className="text-right py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {product.imageUrl || product.imageUrls[0] ? (
                                <img loading="lazy" decoding="async"
                                  src={product.imageUrl || product.imageUrls[0]}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-2xl">ðŸ“¦</span>
                              )}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {product.name}
                              </div>
                              {product.tags.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                  {product.tags.slice(0, 2).map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-600"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {product.vendor?.storeName || "Unknown"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {product.category?.name || "Uncategorized"}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            ETB {product.price.toFixed(2)}
                          </div>
                          {product.discountPrice && (
                            <div className="text-xs text-emerald-600">
                              Sale: ETB {product.discountPrice.toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div
                            className={`font-semibold ${
                              product.stock === 0
                                ? "text-red-600"
                                : product.stock < 10
                                  ? "text-amber-600"
                                  : "text-slate-900"
                            }`}
                          >
                            {product.stock === 0 ? (
                              "Out of Stock"
                            ) : (
                              <>
                                {product.stock} units
                                {product.stock < 10 && (
                                  <span className="ml-1 text-xs">(Low)</span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {product.orderCount} orders
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`px-2 py-1 rounded-md text-xs font-bold ${
                                product.isAvailable
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {product.isAvailable ? "Available" : "Unavailable"}
                            </span>
                            {product.isFeatured && (
                              <span className="px-2 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800">
                                â­ Featured
                              </span>
                            )}
                            {product.isFlagged && (
                              <span className="px-2 py-1 rounded-md text-xs font-bold bg-red-100 text-red-800">
                                ðŸš© Flagged
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openDetailsModal(product)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="View Details"
                            >
                              ðŸ‘ï¸
                            </button>
                            <button
                              onClick={() => handleToggleAvailability(product)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                              title={product.isAvailable ? "Make Unavailable" : "Make Available"}
                            >
                              {product.isAvailable ? "ðŸ”’" : "ðŸ”“"}
                            </button>
                            {product.isFlagged ? (
                              <button
                                onClick={() => handleApproveProduct(product)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                title="Approve"
                              >
                                âœ…
                              </button>
                            ) : (
                              <button
                                onClick={() => openFlagModal(product)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Flag"
                              >
                                ðŸš©
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteProduct(product)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete"
                            >
                              ðŸ—‘ï¸
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length === 0 && (
                <div className="py-24 text-center">
                  <div className="text-6xl mb-4">ðŸ“¦</div>
                  <p className="text-slate-600 font-semibold">
                    No products found matching your filters
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Product Details Modal */}
      {showDetailsModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 my-8">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                Product Details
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
              {/* Product Image */}
              <div className="flex items-start gap-6">
                <div className="w-48 h-48 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {selectedProduct.imageUrl || selectedProduct.imageUrls[0] ? (
                    <img loading="lazy" decoding="async"
                      src={selectedProduct.imageUrl || selectedProduct.imageUrls[0]}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">ðŸ“¦</span>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {selectedProduct.name}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {selectedProduct.vendor?.storeName} â€¢ {selectedProduct.category?.name}
                    </p>
                  </div>

                  {selectedProduct.description && (
                    <p className="text-slate-600">{selectedProduct.description}</p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Product Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 rounded-xl bg-slate-50">
                  <div className="text-2xl font-bold text-slate-900">
                    ETB {selectedProduct.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Regular Price</div>
                </div>
                {selectedProduct.discountPrice && (
                  <div className="text-center p-4 rounded-xl bg-emerald-50">
                    <div className="text-2xl font-bold text-emerald-700">
                      ETB {selectedProduct.discountPrice.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Sale Price</div>
                  </div>
                )}
                <div className="text-center p-4 rounded-xl bg-slate-50">
                  <div className="text-2xl font-bold text-slate-900">
                    {selectedProduct.stock}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">In Stock</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-slate-50">
                  <div className="text-2xl font-bold text-slate-900">
                    {selectedProduct.orderCount}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Total Orders</div>
                </div>
              </div>

              {/* Flagged Alert */}
              {selectedProduct.isFlagged && selectedProduct.flagReason && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">ðŸš©</span>
                    <div>
                      <div className="font-bold text-red-900">Flagged for Review</div>
                      <div className="text-sm text-red-700 mt-1">
                        {selectedProduct.flagReason}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleToggleAvailability(selectedProduct)}
                  className={`flex-1 px-4 py-3 rounded-xl font-bold transition-all ${
                    selectedProduct.isAvailable
                      ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
                      : "bg-emerald-600 text-white hover:bg-emerald-500"
                  }`}
                >
                  {selectedProduct.isAvailable ? "ðŸ”’ Make Unavailable" : "ðŸ”“ Make Available"}
                </button>
                {selectedProduct.isFlagged ? (
                  <button
                    onClick={() => handleApproveProduct(selectedProduct)}
                    className="flex-1 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all"
                  >
                    âœ… Approve Product
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      openFlagModal(selectedProduct);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all"
                  >
                    ðŸš© Flag for Review
                  </button>
                )}
                <button
                  onClick={() => handleDeleteProduct(selectedProduct)}
                  className="px-4 py-3 rounded-xl border border-red-200 text-red-700 font-bold hover:bg-red-50 transition-all"
                >
                  ðŸ—‘ï¸ Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flag Product Modal */}
      {showFlagModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Flag Product for Review
              </h3>
              <button
                onClick={() => {
                  setShowFlagModal(false);
                  setFlagReason("");
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                âœ•
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900">
                  {selectedProduct.name}
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {selectedProduct.vendor?.storeName}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Reason for Flagging *
                </label>
                <textarea
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                  placeholder="Enter reason for flagging this product..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowFlagModal(false);
                    setFlagReason("");
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleFlagProduct(selectedProduct)}
                  disabled={!flagReason.trim()}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ðŸš© Flag Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Add Product</h3>
              <button
                onClick={() => setShowAddProduct(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                âœ•
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Vendor *</label>
                <select
                  value={newProduct.vendorId}
                  onChange={(e) => setNewProduct({ ...newProduct, vendorId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  required
                >
                  <option value="">Select a vendor</option>
                  {(allVendors.length ? allVendors : vendors).map((v: any) => (
                    <option key={v.id} value={v.id}>{v.storeName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Product Name *</label>
                <input
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Price (ETB) *</label>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={newProduct.categoryId}
                  onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold disabled:opacity-50"
                >
                  {savingProduct ? "Savingâ€¦" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
