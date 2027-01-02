"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, MapPin, Search, ShoppingCart, Bell, ChevronDown } from "lucide-react";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { getActiveDeliveryAddress, getCustomerCartCount } from "@/lib/customer-store";
import { useUnreadCounts } from "@/lib/useUnreadCounts";

interface CustomerHeaderProps {
  cartItemCount?: number;
  notificationCount?: number;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
}

export default function CustomerHeader({
  cartItemCount = 0,
  notificationCount = 0,
  searchValue,
  onSearchChange,
}: CustomerHeaderProps) {
  const [internalSearch, setInternalSearch] = useState("");
  const [liveCartCount, setLiveCartCount] = useState(cartItemCount);
  const [activeAddress, setActiveAddress] = useState("");
  const query = searchValue !== undefined ? searchValue : internalSearch;
  const { notificationCount: liveNotifCount, messageCount } = useUnreadCounts();
  const notifBadge = notificationCount > 0 ? notificationCount : liveNotifCount;

  useEffect(() => {
    const sync = () => {
      setLiveCartCount(getCustomerCartCount());
      setActiveAddress(getActiveDeliveryAddress());
    };
    sync();
    window.addEventListener("berry:customer-store", sync);
    return () => window.removeEventListener("berry:customer-store", sync);
  }, []);

  const handleChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim() && !onSearchChange) {
      window.location.href = `/dashboard/customer/search?q=${encodeURIComponent(query.trim())}`;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 h-16 bg-[#282C4B] text-white border-b border-white/15 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 shrink-0 shadow-sm">
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("berry:customer-toggle-menu"))}
        className="lg:hidden p-2 rounded-lg hover:bg-white/15 text-white shrink-0"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Delivery Address Selector */}
      <Link
        href="/dashboard/customer/addresses"
        className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20 text-xs font-medium text-sky-100 hover:bg-white/20 transition max-w-xs truncate"
      >
        <MapPin className="w-3.5 h-3.5 text-sky-200 shrink-0" />
        <span className="truncate">
          Deliver to:{" "}
          <strong className="text-white">{activeAddress || "Set delivery address"}</strong>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-sky-200 shrink-0" />
      </Link>

      {/* Search Input */}
      <div className="flex-1 min-w-0 max-w-md flex items-center gap-2 px-3 py-2 rounded-lg bg-white/15 border border-white/20">
        <Search className="w-3.5 h-3.5 text-sky-100 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search dishes, groceries, restaurants or shops..."
          className="bg-transparent text-xs text-white placeholder-sky-100/75 focus:outline-none w-full min-w-0"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/20 bg-white/10">
          <Link
            href="/dashboard/customer/cart"
            className="text-xs font-semibold text-white hover:text-sky-100 px-1.5 py-1 flex items-center gap-1.5"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-sky-200" />
            <span>Cart ({liveCartCount})</span>
          </Link>
          <Link
            href="/dashboard/customer/checkout"
            className="px-3 py-1.5 rounded-md bg-white text-[#282C4B] hover:bg-sky-50 text-xs font-semibold transition"
          >
            Quick checkout
          </Link>
        </div>

        <Link
          href="/dashboard/customer/cart"
          className="sm:hidden relative w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center text-white transition"
          title="Cart"
          aria-label="Shopping Cart"
        >
          <ShoppingCart className="w-4 h-4" />
          {liveCartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold flex items-center justify-center">
              {liveCartCount > 99 ? "99+" : liveCartCount}
            </span>
          )}
        </Link>

        <Link
          href="/dashboard/customer/notifications"
          className="relative w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center text-white transition"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {notifBadge > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400" />
          )}
        </Link>

        <ProfileMenu
          subtitle="Customer"
          compact
          onDarkHeader
          profileHref="/dashboard/customer/profile"
          profileLabel="My Profile"
        />
      </div>
    </header>
  );
}
