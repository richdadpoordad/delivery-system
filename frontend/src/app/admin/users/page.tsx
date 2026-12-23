"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

interface UserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: "ACTIVE" | "SUSPENDED" | "UNVERIFIED";
  address?: string;
  ordersCount?: number;
  totalSpent?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Filtering states
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("ALL");
  const [userStatusFilter, setUserStatusFilter] = useState<string>("ALL");

  // Modal states
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [orderHistoryUser, setOrderHistoryUser] = useState<UserItem | null>(null);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // New User Form State
  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "customer",
    status: "ACTIVE",
    address: "",
    notes: "",
  });

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadUsers = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/users?limit=100");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err: any) {
      console.error("Failed to load users:", err);
      showToast("Could not load users", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = userSearch.toLowerCase();
      const matchesSearch =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q) ||
        (u.address && u.address.toLowerCase().includes(q));

      const matchesRole =
        userRoleFilter === "ALL" ||
        u.role.toLowerCase() === userRoleFilter.toLowerCase();
      const matchesStatus =
        userStatusFilter === "ALL" || u.status === userStatusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, userSearch, userRoleFilter, userStatusFilter]);

  async function handleToggleUserStatus(user: UserItem) {
    const nextStatus = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id ? { ...u, status: nextStatus as any } : u,
          ),
        );
        if (selectedUser?.id === user.id) {
          setSelectedUser((p) =>
            p ? { ...p, status: nextStatus as any } : null,
          );
        }
        showToast(`User ${user.name} marked as ${nextStatus}`);
        loadUsers();
      } else {
        showToast("Failed to update user status", "error");
      }
    } catch (err) {
      showToast("Network error updating user", "error");
    }
  }

  async function handleChangeUserRole(user: UserItem, newRole: string) {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u)),
        );
        if (selectedUser?.id === user.id) {
          setSelectedUser((p) => (p ? { ...p, role: newRole } : null));
        }
        showToast(`Role for ${user.name} changed to ${newRole}`);
        loadUsers();
      } else {
        showToast("Failed to change user role", "error");
      }
    } catch (err) {
      showToast("Network error changing role", "error");
    }
  }

  async function handleDeleteUser(user: UserItem) {
    if (
      !window.confirm(
        `Are you sure you want to deactivate and remove account for ${user.name}?`,
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        if (selectedUser?.id === user.id) setSelectedUser(null);
        showToast(`User account removed: ${user.name}`);
        loadUsers();
      } else {
        showToast("Failed to delete user", "error");
      }
    } catch (err) {
      showToast("Network error deleting user", "error");
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!newUserData.name || !newUserData.phone) {
      showToast("Name and phone are required", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUserData),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`User ${newUserData.name} created successfully!`);
        setShowAddUserModal(false);
        setNewUserData({
          name: "",
          email: "",
          phone: "",
          role: "customer",
          status: "ACTIVE",
          address: "",
          notes: "",
        });
        loadUsers();
      } else {
        showToast(data.error || "Failed to create user", "error");
      }
    } catch {
      showToast("Error creating user", "error");
    }
  }

  async function handleViewOrders(user: UserItem) {
    setOrderHistoryUser(user);
    setOrderHistory([]);
    setLoadingOrders(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/orders`);
      if (res.ok) {
        const data = await res.json();
        setOrderHistory(data.orders || []);
      } else {
        showToast("Failed to load order history", "error");
      }
    } catch {
      showToast("Network error loading order history", "error");
    } finally {
      setLoadingOrders(false);
    }
  }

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
          <span>{toastMessage.type === "success" ? "âœ…" : "âš ï¸"}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-900 flex items-center justify-center text-lg text-white shadow-md">
                ðŸ‘¥
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  User{" "}
                  <span className="text-emerald-600 font-bold">Management</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Manage all platform users and roles
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadUsers}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100:bg-slate-800 transition-all shadow-sm active:scale-95"
            >
              <span className={`text-sm ${refreshing ? "animate-spin" : ""}`}>
                ðŸ”„
              </span>
              <span className="hidden md:inline">
                {refreshing ? "Syncingâ€¦" : "Refresh"}
              </span>
            </button>

            <button
              onClick={() => setShowAddUserModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <span>âž•</span>
              <span>Add User</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading users...
            </p>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Search Users
                  </label>
                  <input
                    type="text"
                    placeholder="Search by name, email, phone..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="w-full sm:w-40">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Role
                  </label>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="customer">Customer</option>
                    <option value="courier">Courier</option>
                    <option value="dispatcher">Dispatcher</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="w-full sm:w-40">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="ALL">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="UNVERIFIED">Unverified</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  All Users ({filteredUsers.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        User
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Contact
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Role
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Activity
                      </th>
                      <th className="text-right py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-slate-100 hover:bg-slate-50:bg-slate-900/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {user.name[0]}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {user.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                ID: {user.id.slice(0, 8)}...
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">{user.email}</div>
                          <div className="text-xs text-slate-500">
                            {user.phone}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 rounded-md text-xs font-bold bg-purple-100 text-purple-800 uppercase">
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                              user.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : user.status === "SUSPENDED"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-slate-500">
                            {user.ordersCount || 0} orders
                          </div>
                          <div className="text-xs text-slate-500">
                            ETB {user.totalSpent || 0} spent
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewOrders(user)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50:bg-emerald-950/40 transition-colors"
                              title="Order History"
                            >
                              ðŸ“¦
                            </button>
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50:bg-blue-950/40 transition-colors"
                              title="View Details"
                            >
                              ðŸ‘ï¸
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(user)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50:bg-amber-950/40 transition-colors"
                              title={
                                user.status === "ACTIVE"
                                  ? "Suspend"
                                  : "Activate"
                              }
                            >
                              {user.status === "ACTIVE" ? "ðŸ”’" : "ðŸ”“"}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50:bg-rose-950/40 transition-colors"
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
            </div>
          </>
        )}
      </main>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Add New User</h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900:text-white hover:bg-slate-100:bg-slate-800 transition-colors"
              >
                âœ•
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUserData.name}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={newUserData.email}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={newUserData.phone}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, phone: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Role
                </label>
                <select
                  value={newUserData.role}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, role: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="customer">Customer</option>
                  <option value="courier">Courier</option>
                  <option value="dispatcher">Dispatcher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={newUserData.address}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, address: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-100:bg-slate-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">User Details</h3>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900:text-white hover:bg-slate-100:bg-slate-800 transition-colors"
              >
                âœ•
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-white font-bold text-2xl">
                  {selectedUser.name[0]}
                </div>
                <div>
                  <div className="text-lg font-bold text-slate-900">
                    {selectedUser.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {selectedUser.email}
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedUser.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Role:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedUser.role}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedUser.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Orders:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedUser.ordersCount || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Spent:</span>
                  <span className="font-semibold text-slate-900">
                    ETB {selectedUser.totalSpent || 0}
                  </span>
                </div>
                {selectedUser.address && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Address:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedUser.address}
                    </span>
                  </div>
                )}
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Change Role
                </label>
                <div className="flex gap-2">
                  {["customer", "courier", "dispatcher", "admin"].map(
                    (role) => (
                      <button
                        key={role}
                        onClick={() => handleChangeUserRole(selectedUser, role)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                          selectedUser.role === role
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200:bg-slate-700"
                        }`}
                      >
                        {role}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Order History Modal */}
      {orderHistoryUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Order History â€” {orderHistoryUser.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {orderHistoryUser.email} Â· {orderHistoryUser.phone}
                </p>
              </div>
              <button
                onClick={() => setOrderHistoryUser(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                âœ•
              </button>
            </div>

            {loadingOrders ? (
              <div className="py-16 text-center text-sm text-slate-500">
                Loading order historyâ€¦
              </div>
            ) : orderHistory.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">
                This customer has not placed any orders yet.
              </div>
            ) : (
              <div className="space-y-3">
                {orderHistory.map((order: any) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        #{String(order.id).slice(0, 8).toUpperCase()}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(order.placedAt).toLocaleString()} Â·{" "}
                        {order.vendor?.storeName || "Vendor"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {Array.isArray(order.items)
                          ? order.items
                              .map(
                                (i: any) =>
                                  `${i.qty || 1}x ${i.productName || i.product?.name || "Item"}`,
                              )
                              .join(", ")
                          : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600">
                        ETB {order.total ?? 0}
                      </div>
                      <div className="text-xs font-semibold text-slate-600">
                        {String(order.status || "").replace(/_/g, " ")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
