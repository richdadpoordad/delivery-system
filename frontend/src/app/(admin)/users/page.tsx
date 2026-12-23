"use client";

export const dynamic = 'force-dynamic';
import React, { useState, useEffect } from "react";
import Link from "next/link";
import TopBar from "@/components/dashboard/TopBar";
import StatCard from "@/components/dashboard/StatCard";

type Role = "CUSTOMER" | "VENDOR" | "DRIVER" | "ADMIN";

type User = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: Role;
  isActive: boolean;
  joined: string;
  orders?: number;
};

const roleBadge: Record<Role, string> = {
  CUSTOMER: "bg-pink-100 text-pink-700",
  VENDOR: "bg-violet-100 text-violet-700",
  DRIVER: "bg-blue-100 text-blue-700",
  ADMIN: "bg-gray-100 text-gray-700",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch("/api/admin/users?limit=100");
        if (res.ok) {
          const data = await res.json();
          const mapped: User[] = (data.users || []).map((u: any) => ({
            id: u.id,
            name: u.name,
            phone: u.phone,
            email: u.email,
            role: (u.role?.toUpperCase() === "COURIER"
              ? "DRIVER"
              : u.role?.toUpperCase()) as Role,
            isActive: u.status === "ACTIVE",
            joined: new Date(u.createdAt).toLocaleDateString([], {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            orders: u.ordersCount || 0,
          }));
          setUsers(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      (u.email ?? "").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  async function toggleActive(id: string) {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextStatus = target.isActive ? "SUSPENDED" : "ACTIVE";
    try {
      await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      setUsers((us) =>
        us.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u)),
      );
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  }

  async function changeRole(id: string, role: Role) {
    try {
      await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: role.toLowerCase() }),
      });
      setUsers((us) => us.map((u) => (u.id === id ? { ...u, role } : u)));
    } catch (err) {
      console.error("Failed to change role:", err);
    }
  }

  return (
    <div className="min-h-full">
      <TopBar
        title="User & Customer Management"
        subtitle="Manage roles, access, and customer accounts in Neon PostgreSQL"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition-all shadow-sm"
            >
              ðŸ›¡ï¸ Full Admin Hub
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Users"
            value={users.length}
            icon="ðŸ‘¥"
            color="pink"
            trend={{ value: "Live Cloud Data", up: true }}
          />
          <StatCard
            label="Customers"
            value={users.filter((u) => u.role === "CUSTOMER").length}
            icon="ðŸ›ï¸"
            color="pink"
          />
          <StatCard
            label="Vendors"
            value={users.filter((u) => u.role === "VENDOR").length}
            icon="ðŸª"
            color="violet"
          />
          <StatCard
            label="Drivers / Couriers"
            value={users.filter((u) => u.role === "DRIVER").length}
            icon="ðŸ›µ"
            color="blue"
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                ðŸ”
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers & staffâ€¦"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              {(["ALL", "CUSTOMER", "VENDOR", "DRIVER", "ADMIN"] as const).map(
                (r) => (
                  <button
                    key={r}
                    onClick={() => setRoleFilter(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      roleFilter === r
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {r === "ALL" ? "All" : r[0] + r.slice(1).toLowerCase()}
                  </button>
                ),
              )}
            </div>

            <p className="text-sm text-gray-500 ml-auto">
              {filtered.length} users
            </p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {[
                    "User",
                    "Phone",
                    "Role",
                    "Orders",
                    "Joined",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-gray-50/60:bg-gray-900/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                          {u.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {u.name}
                          </p>
                          <p className="text-xs text-gray-400 truncate max-w-[140px]">
                            {u.email ?? "â€”"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                      {u.phone}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          changeRole(u.id, e.target.value as Role)
                        }
                        className={`text-xs font-semibold px-2 py-1 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-300 ${roleBadge[u.role]}`}
                      >
                        {(
                          ["CUSTOMER", "VENDOR", "DRIVER", "ADMIN"] as Role[]
                        ).map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {u.orders ?? "â€”"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {u.joined}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleActive(u.id)}
                        className={`relative inline-flex h-6 w-11 rounded-full border-2 transition-all duration-200 ${
                          u.isActive
                            ? "bg-emerald-500 border-emerald-500"
                            : "bg-gray-200 border-gray-200"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${
                            u.isActive ? "left-5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Link
                          href="/dashboard/admin"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100:bg-gray-800 transition-colors text-sm"
                          title="View Full Profile in Admin Hub"
                        >
                          ðŸ‘ï¸
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
