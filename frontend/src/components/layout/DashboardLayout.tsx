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
      { label: "Home", icon: "🏠", href: "/dashboard" },
      { label: "Browse", icon: "🔍", href: "/dashboard/browse" },
      { label: "Cart & Checkout", icon: "🛒", href: "/dashboard/cart", badge: "2" },
      { label: "My Orders", icon: "📦", href: "/dashboard/orders", badge: "1 Active" },
      { label: "Tracking", icon: "📍", href: "/dashboard/tracking" },
      { label: "Addresses", icon: "📮", href: "/dashboard/addresses" },
      { label: "Payments", icon: "💳", href: "/dashboard/payments" },
      { label: "Offers", icon: "🎁", href: "/dashboard/offers" },
      { label: "Messages & Support", icon: "💬", href: "/dashboard/messages", badge: "1" },
      { label: "Notifications", icon: "🔔", href: "/dashboard/notifications" },
      { label: "Reviews", icon: "⭐", href: "/dashboard/reviews" },
      { label: "Favorites", icon: "❤️", href: "/dashboard/favorites" },
      { label: "Profile & Settings", icon: "⚙️", href: "/dashboard/profile" },
    ],
    vendor: [
      { label: "Home", icon: "🏠", href: "/vendor-dashboard" },
      { label: "Orders", icon: "📦", href: "/vendor/orders", badge: "4" },
      { label: "Products", icon: "🍔", href: "/vendor/products" },
      { label: "Menu", icon: "📋", href: "/vendor/menu" },
      { label: "Finance & Earnings", icon: "💰", href: "/vendor/finance" },
      { label: "Customers", icon: "👥", href: "/vendor/customers" },
      { label: "Locations", icon: "📍", href: "/vendor/locations" },
      { label: "Messages & Support", icon: "💬", href: "/vendor/messages", badge: "2" },
      { label: "Notifications", icon: "🔔", href: "/vendor/notifications", badge: "5" },
      { label: "Settings", icon: "⚙️", href: "/vendor/settings" },
    ],
    driver: [
      { label: "Home", icon: "🏠", href: "/driver-dashboard" },
      { label: "Requests", icon: "📬", href: "/driver/requests", badge: "3" },
      { label: "Active Delivery", icon: "🚗", href: "/driver/active", badge: "ACTIVE" },
      { label: "Map", icon: "🗺️", href: "/driver/map" },
      { label: "Earnings", icon: "💵", href: "/driver/earnings" },
      { label: "Payouts & Cash", icon: "💰", href: "/driver/payouts" },
      { label: "History", icon: "📜", href: "/driver/history" },
      { label: "Performance", icon: "📊", href: "/driver/performance" },
      { label: "Messages", icon: "💬", href: "/driver/messages", badge: "2" },
      { label: "Notifications", icon: "🔔", href: "/driver/notifications" },
      { label: "Profile", icon: "👤", href: "/driver/profile" },
      { label: "Documents", icon: "📄", href: "/driver/documents", badge: "!" },
      { label: "Settings", icon: "⚙️", href: "/driver/settings" },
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
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20 -translate-x-full lg:translate-x-0"
        } shadow-2xl overflow-y-auto`}
        style={{
          background: 'linear-gradient(180deg, #1a6b8c 0%, #15597a 25%, #104d6b 50%, #0c3f5a 75%, #083248 100%)'
        }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-white/10">
          {sidebarOpen ? (
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-2xl shadow-lg group-hover:scale-105 transition-transform border border-white/20">
                🍓
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-lg leading-tight">
                  Berry
                </span>
                <span className="text-xs text-blue-200 font-medium">
                  Delivery
                </span>
              </div>
            </Link>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-2xl shadow-lg mx-auto border border-white/20">
              🍓
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="px-3 py-6 space-y-1 overflow-y-auto h-[calc(100vh-180px)]">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  // Close sidebar on mobile after navigation
                  if (window.innerWidth < 1024) {
                    setSidebarOpen(false);
                  }
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all group relative ${
                  isActive
                    ? "bg-white/15 backdrop-blur-sm text-white shadow-lg border border-white/20"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-xl flex-shrink-0">{item.icon || "📍"}</span>
                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-sm font-medium">{item.label}</span>
                    {item.badge && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {!sidebarOpen && item.badge && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Toggle Button - Desktop Only */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white/15 backdrop-blur-sm text-white rounded-full shadow-lg hover:scale-105 transition-transform items-center justify-center font-bold border border-white/20"
        >
          {sidebarOpen ? "←" : "→"}
        </button>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col h-screen transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-20"
        }`}
      >
        {/* Fixed Header - Always Visible */}
        <header 
          className="fixed top-0 right-0 z-30 bg-white border-b border-slate-200 shadow-sm transition-all duration-300 h-16 lg:h-20"
          style={{ 
            left: sidebarOpen ? '0' : '0',
            width: '100%',
            position: 'fixed'
          }}
        >
          <div className="flex items-center justify-between h-16 lg:h-20 px-4 lg:px-8"
            style={{
              marginLeft: window.innerWidth >= 1024 ? (sidebarOpen ? '16rem' : '5rem') : '0'
            }}
          >
            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center"
            >
              <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            {/* Left: Title - Hidden on Mobile */}
            <div className="hidden lg:flex items-center gap-4">
              <div
                className={`bg-gradient-to-r ${roleColors[role]} text-white px-4 py-2 rounded-xl shadow-lg`}
              >
                <h1 className="font-bold text-base lg:text-lg">{roleTitles[role]}</h1>
              </div>
            </div>
            
            {/* Mobile Title */}
            <h1 className="lg:hidden font-bold text-[#074868] text-lg">Berry Delivery</h1>

            {/* Right: Search, Notifications, Profile */}
            <div className="flex items-center gap-4">
              {/* Search - Desktop Only */}
              <div className="hidden xl:flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2 w-64 xl:w-80">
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
              <button className="relative w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center">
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
                  className="flex items-center gap-2 lg:gap-3 hover:bg-slate-100 rounded-xl px-2 lg:px-3 py-2 transition-colors"
                >
                  <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gradient-to-r from-[#1a6b8c] to-[#104d6b] flex items-center justify-center text-white font-bold shadow-lg text-sm">
                    {userAvatar || userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-bold text-slate-900 truncate max-w-[120px]">
                      {userName}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">{role}</p>
                  </div>
                  <svg
                    className="hidden lg:block w-4 h-4 text-slate-400"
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
        <main 
          className="flex-1 overflow-y-auto bg-slate-50 h-screen"
          style={{
            paddingTop: window.innerWidth >= 1024 ? '5rem' : '4rem',
            paddingLeft: window.innerWidth >= 1024 ? '1rem' : '1rem',
            paddingRight: window.innerWidth >= 1024 ? '2rem' : '1rem',
            paddingBottom: '2rem'
          }}
        >
          <div className="w-full h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
