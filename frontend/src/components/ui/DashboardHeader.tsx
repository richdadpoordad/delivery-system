"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  role: "customer" | "driver" | "vendor" | "admin";
  userName?: string;
  userInitials?: string;
  profileImage?: string;
}

const headerGradients = {
  customer: "from-emerald-600 to-teal-600",
  driver: "from-blue-600 to-cyan-600",
  vendor: "from-orange-600 to-amber-600",
  admin: "from-purple-600 to-indigo-600",
};

const badgeColors = {
  customer: "bg-emerald-100 text-emerald-800",
  driver: "bg-blue-100 text-blue-800",
  vendor: "bg-orange-100 text-orange-800",
  admin: "bg-purple-100 text-purple-800",
};

export function DashboardHeader({
  title,
  subtitle,
  role,
  userName = "User",
  userInitials = "U",
  profileImage,
}: DashboardHeaderProps) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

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

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-slate-200 shadow-sm">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar - Logo, Title, User menu */}
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Left - Logo and Title */}
          <Link
            href={`/dashboard/${role}`}
            className="flex items-center gap-3 group flex-1 min-w-0"
          >
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${headerGradients[role]} flex items-center justify-center text-white text-lg flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform`}
            >
              {role === "customer" && "🛒"}
              {role === "driver" && "🚚"}
              {role === "vendor" && "🍇"}
              {role === "admin" && "⚙️"}
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-slate-900 truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </Link>

          {/* Right - User menu */}
          <div className="flex items-center gap-3">
            {/* Role badge - hidden on mobile */}
            <div
              className={`hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold ${badgeColors[role]}`}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </div>

            {/* User menu button */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 h-10 px-3 rounded-lg hover:bg-slate-100:bg-slate-800 transition-colors"
                title={userName}
              >
                {profileImage ? (
                  <img loading="lazy" decoding="async"
                    src={profileImage}
                    alt={userName}
                    className="w-8 h-8 rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${headerGradients[role]} text-white text-sm font-bold flex items-center justify-center flex-shrink-0`}
                  >
                    {userInitials}
                  </div>
                )}
                <div className="hidden sm:flex items-center">
                  <svg
                    className={`w-4 h-4 text-slate-600 transition-transform ${
                      showMenu ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                  </svg>
                </div>
              </button>

              {/* Dropdown menu */}
              {showMenu && (
                <div className="absolute top-12 right-0 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {userName}
                    </p>
                    <p
                      className={`text-xs ${badgeColors[role]} rounded px-2 py-1 inline-block mt-1`}
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/${role}/profile`}
                    onClick={() => setShowMenu(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100:bg-slate-700 transition-colors"
                  >
                    👤 View Profile
                  </Link>

                  <Link
                    href={`/dashboard/${role}/settings`}
                    onClick={() => setShowMenu(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100:bg-slate-700 transition-colors"
                  >
                    ⚙️ Settings
                  </Link>

                  <div className="border-t border-slate-200 my-2" />

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50:bg-red-950/20 transition-colors"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
