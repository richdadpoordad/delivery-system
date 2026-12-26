"use client";

import React, { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface NavItem {
  label: string;
  icon: string;
  href: string;
  badge?: string;
}

interface DashboardLayoutProps {
  children: ReactNode;
  role: "admin" | "customer" | "vendor" | "driver";
  userName?: string;
  userAvatar?: string;
}

export default function DashboardLayout({
  children,
  role,
  userName = "User",
  userAvatar,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navigationByRole: Record<string, NavItem[]> = {
    admin: [
      { label: "Dashboard", icon: "", href: "/admin" },
      { label: "Orders", icon: "", href: "/admin/orders" },
      { label: "Users", icon: "", href: "/admin/users" },
      { label: "Couriers", icon: "", href: "/admin/couriers" },
      { label: "Analytics", icon: "", href: "/admin/analytics" },
      { label: "Finance", icon: "", href: "/admin/finance" },
      { label: "Audit Logs", icon: "", href: "/admin/audit" },
      { label: "Settings", icon: "", href: "/admin/settings" },
    ],
    customer: [
      { label: "Dashboard", icon: "", href: "/dashboard" },
      { label: "Browse", icon: "", href: "/dashboard/browse" },
      { label: "Cart", icon: "", href: "/dashboard/cart", badge: "3" },
      { label: "Orders", icon: "", href: "/dashboard/orders" },
      { label: "Favorites", icon: "", href: "/dashboard/favorites" },
      { label: "Profile", icon: "", href: "/dashboard/profile" },
      { label: "Settings", icon: "", href: "/dashboard/settings" },
    ],
    vendor: [
      { label: "Dashboard", icon: "", href: "/vendor-dashboard" },
      { label: "Products", icon: "", href: "/products" },
      { label: "Orders", icon: "", href: "/orders" },
      { label: "Analytics", icon: "", href: "/vendor/analytics" },
      { label: "Reviews", icon: "⭐", href: "/vendor/reviews" },
      { label: "Settings", icon: "", href: "/vendor/settings" },
    ],
    driver: [
      { label: "Dashboard", icon: "", href: "/driver-dashboard" },
      {
        label: "Active Orders",
        icon: "",
        href: "/driver/active",
        badge: "2",
      },
      { label: "History", icon: "", href: "/driver/history" },
      { label: "Earnings", icon: "", href: "/driver/earnings" },
      { label: "Profile", icon: "", href: "/driver/profile" },
      { label: "Settings", icon: "", href: "/driver/settings" },
    ],
  };

  const navigation = navigationByRole[role] || navigationByRole.customer;

  const handleLogout = async () => {
    try {
      // Call backend logout endpoint
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      // Always clear client data
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("auth_user");
      sessionStorage.clear();
      
      // Redirect to login
      window.location.href = '/login';
    }
  };

  const roleColors = {
    admin: "from-blue-600 to-indigo-600",
    customer: "from-[#7a1c44] to-[#9d174d]",
    vendor: "from-purple-600 to-pink-600",
    driver: "from-orange-600 to-red-600",
  };

  const roleTitles = {
    admin: "Admin Portal",
    customer: "Customer Dashboard",
    vendor: "Vendor Portal",
    driver: "Driver Portal",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden fixed inset-0">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        } bg-gradient-to-b from-blue-600 to-blue-800 shadow-2xl overflow-y-auto`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-blue-500/30">
          {sidebarOpen ? (
            <Link href="/"className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-2xl shadow-lg group-hover:scale-105 transition-transform">
                
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-lg leading-tight">
                  Berry
                </span>
                <span className="text-xs text-blue-100 font-medium">
                  Delivery
                </span>
              </div>
            </Link>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-2xl shadow-lg mx-auto">
              
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="px-3 py-6 space-y-2 overflow-y-auto h-[calc(100vh-180px)]">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all group relative ${
                  isActive
                    ? "bg-white text-blue-600 shadow-lg"
                    : "text-blue-100 hover:bg-blue-700/50 hover:text-white"
                }`}
              >
                <span className="text-2xl flex-shrink-0">{item.icon}</span>
                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-sm">{item.label}</span>
                    {item.badge && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {!sidebarOpen && item.badge && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white text-blue-600 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center font-bold"
        >
          {sidebarOpen ? "←" : "→"}
        </button>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col h-screen transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-20"}`}
      >
        {/* Fixed Header - Always Visible */}
        <header 
          className="fixed top-0 right-0 z-40 bg-white border-b border-slate-200 shadow-sm transition-all duration-300 h-20"
          style={{ 
            left: sidebarOpen ? '16rem' : '5rem',
            width: sidebarOpen ? 'calc(100% - 16rem)' : 'calc(100% - 5rem)',
            position: 'fixed'
          }}
        >
          <div className="flex items-center justify-between h-20 px-8">
            {/* Left: Title */}
            <div className="flex items-center gap-4">
              <div
                className={`bg-gradient-to-r ${roleColors[role]} text-white px-4 py-2 rounded-xl shadow-lg`}
              >
                <h1 className="font-bold text-lg">{roleTitles[role]}</h1>
              </div>
            </div>

            {/* Right: Search, Notifications, Profile */}
            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2 w-80">
                <svg
                  className="w-5 h-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-400 w-full"
                />
              </div>

              {/* Notifications */}
              <button className="relative w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200:bg-slate-700 transition-colors flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  3
                </span>
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-3 hover:bg-slate-100:bg-slate-800 rounded-xl px-3 py-2 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg">
                    {userAvatar || userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-bold text-slate-900">
                      {userName}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">{role}</p>
                  </div>
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50">
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100:bg-slate-700 transition-colors"
                    >
                      <span className="text-xl"></span>
                      <span className="text-sm font-medium text-slate-700">
                        Profile
                      </span>
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100:bg-slate-700 transition-colors"
                    >
                      <span className="text-xl"></span>
                      <span className="text-sm font-medium text-slate-700">
                        Settings
                      </span>
                    </Link>
                    <hr className="my-2 border-slate-200" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50:bg-red-950/20 transition-colors text-red-600"
                    >
                      <span className="text-xl"></span>
                      <span className="text-sm font-medium">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content - Only This Area Scrolls */}
        <main className="flex-1 pt-20 px-4 md:px-8 pb-8 overflow-y-auto bg-gray-50 h-screen">
          <div className="w-full h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
