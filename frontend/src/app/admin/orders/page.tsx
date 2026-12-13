"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

interface OrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  vendorName: string;
  items: string;
  totalEtb: number;
  status:
    | "PENDING"
    | "PREPARING"
    | "READY"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "CANCELLED";
  paymentMethod: string;
  courierId?: string;
  courierName?: string;
  courierPhone?: string;
  estimatedDeliveryMinutes: number;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Filtering states
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");

  // Modal states
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);

  // New Order Form State
  const [newOrderData, setNewOrderData] = useState({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    vendorName: "",
    items: "",
    totalEtb: "",
    paymentMethod: "Telebirr",
    courierName: "",
  });

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadOrders = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err: any) {
      console.error("Failed to load orders:", err);
      showToast("Could not load orders", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const delayedOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === "DELIVERED" || o.status === "CANCELLED") return false;
      const isPastEst = o.estimatedDeliveryMinutes > 30;
      const isOld =
        Date.now() - new Date(o.createdAt).getTime() > 30 * 60 * 1000;
      return isPastEst || isOld;
    });
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = orderSearch.toLowerCase();
      const matchesSearch =
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.vendorName.toLowerCase().includes(q) ||
        (o.courierName && o.courierName.toLowerCase().includes(q)) ||
        o.deliveryAddress.toLowerCase().includes(q);

      let matchesStatus = true;
      if (orderStatusFilter === "ALL") {
        matchesStatus = true;
      } else if (orderStatusFilter === "WAITING_FOR_DRIVER") {
        matchesStatus =
          !o.courierId && o.status !== "DELIVERED" && o.status !== "CANCELLED";
      } else if (orderStatusFilter === "DELAY_ALERT") {
        matchesStatus = delayedOrders.some((d) => d.id === o.id);
      } else if (
        orderStatusFilter === "FAILED" ||
        orderStatusFilter === "RETURNED"
      ) {
        matchesStatus = o.status === "CANCELLED";
      } else {
        matchesStatus = o.status === orderStatusFilter;
      }

      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearch, orderStatusFilter, delayedOrders]);

  async function handleUpdateOrderStatus(order: OrderItem, nextStatus: string) {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, status: nextStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: nextStatus as any } : o,
          ),
        );
        showToast(`Order ${order.orderNumber} status changed to ${nextStatus}`);
        loadOrders();
      } else {
        showToast("Failed to update order status", "error");
      }
    } catch {
      showToast("Network error updating order", "error");
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (
      !newOrderData.customerName ||
      !newOrderData.customerPhone ||
      !newOrderData.totalEtb
    ) {
      showToast("Customer info, items, and total are required", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrderData),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(
          `Order ${data.order?.orderNumber || ""} dispatched successfully!`,
        );
        setShowAddOrderModal(false);
        setNewOrderData({
          customerName: "",
          customerPhone: "",
          deliveryAddress: "",
          vendorName: "",
          items: "",
          totalEtb: "",
          paymentMethod: "Telebirr",
          courierName: "",
        });
        loadOrders();
      } else {
        showToast(data.error || "Failed to dispatch order", "error");
      }
    } catch {
      showToast("Error dispatching order", "error");
    }
  }

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    PREPARING: "bg-blue-100 text-blue-800",
    READY: "bg-indigo-100 text-indigo-800",
    OUT_FOR_DELIVERY: "bg-cyan-100 text-cyan-800",
    DELIVERED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-rose-100 text-rose-800",
  };

  return (
    <div className="min-h-screen bg-slate-50#070b13] text-slate-800 font-sans transition-colors duration-300">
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
          <span>{toastMessage.type === "success" ? "✅" : "⚠️"}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-amber-900 flex items-center justify-center text-lg text-white shadow-md">
                📦
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  Order{" "}
                  <span className="text-amber-600 font-bold">Management</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Track and manage all delivery orders
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadOrders}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100:bg-slate-800 transition-all shadow-sm active:scale-95"
            >
              <span className={`text-sm ${refreshing ? "animate-spin" : ""}`}>
                🔄
              </span>
              <span className="hidden md:inline">
                {refreshing ? "Syncing…" : "Refresh"}
              </span>
            </button>

            <button
              onClick={() => setShowAddOrderModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <span>➕</span>
              <span>Dispatch Order</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading orders...
            </p>
          </div>
        ) : (
          <>
            {/* Order Pipeline Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                {
                  status: "PENDING",
                  label: "Pending",
                  icon: "⏳",
                  count: orders.filter((o) => o.status === "PENDING").length,
                  bg: "bg-amber-500/10 text-amber-600 border-amber-500/20",
                },
                {
                  status: "PREPARING",
                  label: "Preparing",
                  icon: "🍳",
                  count: orders.filter((o) => o.status === "PREPARING").length,
                  bg: "bg-blue-500/10 text-blue-600 border-blue-500/20",
                },
                {
                  status: "READY",
                  label: "Ready",
                  icon: "🛍️",
                  count: orders.filter((o) => o.status === "READY").length,
                  bg: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
                },
                {
                  status: "OUT_FOR_DELIVERY",
                  label: "In Transit",
                  icon: "🛵",
                  count: orders.filter((o) => o.status === "OUT_FOR_DELIVERY")
                    .length,
                  bg: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
                },
                {
                  status: "DELIVERED",
                  label: "Delivered",
                  icon: "✅",
                  count: orders.filter((o) => o.status === "DELIVERED").length,
                  bg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                },
                {
                  status: "CANCELLED",
                  label: "Cancelled",
                  icon: "❌",
                  count: orders.filter((o) => o.status === "CANCELLED").length,
                  bg: "bg-rose-500/10 text-rose-600 border-rose-500/20",
                },
              ].map((step) => (
                <div
                  key={step.status}
                  onClick={() => setOrderStatusFilter(step.status)}
                  className={`p-3.5 rounded-xl border cursor-pointer hover:scale-[1.02] transition-all ${step.bg}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{step.icon}</span>
                    <span className="text-lg font-black">{step.count}</span>
                  </div>
                  <div className="text-xs font-bold mt-2 uppercase tracking-wider">
                    {step.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Search Orders
                  </label>
                  <input
                    type="text"
                    placeholder="Search by order #, customer, vendor..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="w-full sm:w-48">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PREPARING">Preparing</option>
                    <option value="READY">Ready</option>
                    <option value="OUT_FOR_DELIVERY">In Transit</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="WAITING_FOR_DRIVER">
                      Waiting for Driver
                    </option>
                    <option value="DELAY_ALERT">Delay Alert</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  All Orders ({filteredOrders.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Order
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Customer
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Vendor
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Total
                      </th>
                      <th className="text-right py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-slate-100 hover:bg-slate-50:bg-slate-900/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {order.orderNumber}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {order.customerName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {order.customerPhone}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {order.vendorName}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[150px]">
                            {order.items}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${statusColors[order.status]}`}
                          >
                            {order.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            ETB {order.totalEtb}
                          </div>
                          <div className="text-xs text-slate-500">
                            {order.paymentMethod}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50:bg-blue-950/40 transition-colors"
                              title="View Details"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateOrderStatus(order, "DELIVERED")
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50:bg-emerald-950/40 transition-colors"
                              title="Mark Delivered"
                            >
                              ✅
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateOrderStatus(order, "CANCELLED")
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50:bg-rose-950/40 transition-colors"
                              title="Cancel Order"
                            >
                              ❌
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Add Order Modal */}
      {showAddOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Dispatch New Order
              </h3>
              <button
                onClick={() => setShowAddOrderModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900:text-white hover:bg-slate-100:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={newOrderData.customerName}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      customerName: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Customer Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={newOrderData.customerPhone}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      customerPhone: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  value={newOrderData.deliveryAddress}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      deliveryAddress: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Vendor Name *
                </label>
                <input
                  type="text"
                  required
                  value={newOrderData.vendorName}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      vendorName: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Items *
                </label>
                <input
                  type="text"
                  required
                  value={newOrderData.items}
                  onChange={(e) =>
                    setNewOrderData({ ...newOrderData, items: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Total (ETB) *
                </label>
                <input
                  type="number"
                  required
                  value={newOrderData.totalEtb}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      totalEtb: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <select
                  value={newOrderData.paymentMethod}
                  onChange={(e) =>
                    setNewOrderData({
                      ...newOrderData,
                      paymentMethod: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Telebirr">Telebirr</option>
                  <option value="CBE Birr">CBE Birr</option>
                  <option value="Chapa">Chapa</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddOrderModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-100:bg-slate-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all"
                >
                  Dispatch Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Order Details
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900:text-white hover:bg-slate-100:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div className="pb-4 border-b border-slate-200">
                <div className="text-2xl font-black text-slate-900">
                  {selectedOrder.orderNumber}
                </div>
                <div className="text-sm text-slate-500">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.customerPhone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vendor:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.vendorName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Items:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.items}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total:</span>
                  <span className="font-semibold text-slate-900">
                    ETB {selectedOrder.totalEtb}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span
                    className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${statusColors[selectedOrder.status]}`}
                  >
                    {selectedOrder.status.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery Address:</span>
                  <span className="font-semibold text-slate-900 text-right max-w-[150px]">
                    {selectedOrder.deliveryAddress}
                  </span>
                </div>
                {selectedOrder.courierName && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Courier:</span>
                      <span className="font-semibold text-slate-900">
                        {selectedOrder.courierName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Courier Phone:</span>
                      <span className="font-semibold text-slate-900">
                        {selectedOrder.courierPhone}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Update Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "PENDING",
                    "PREPARING",
                    "READY",
                    "OUT_FOR_DELIVERY",
                    "DELIVERED",
                    "CANCELLED",
                  ].map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        handleUpdateOrderStatus(selectedOrder, status);
                        setSelectedOrder(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                        selectedOrder.status === status
                          ? "bg-amber-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200:bg-slate-700"
                      }`}
                    >
                      {status.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
