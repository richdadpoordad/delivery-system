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
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("berry:customer-toggle-menu"))}
        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600 shrink-0"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Delivery Address Selector */}
      <Link
        href="/dashboard/customer/addresses"
        className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700 hover:bg-slate-100 transition max-w-xs truncate"
      >
        <MapPin className="w-3.5 h-3.5 text-[#7a1c44] shrink-0" />
        <span className="truncate">
          Deliver to:{" "}
          <strong className="text-slate-900">{activeAddress || "Set delivery address"}</strong>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </Link>

      {/* Search Input */}
      <div className="flex-1 min-w-0 max-w-md flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search dishes, groceries, restaurants or shops..."
          className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full min-w-0"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200/80 bg-white">
          <Link
            href="/dashboard/customer/cart"
            className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-1.5 py-1 flex items-center gap-1.5"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-slate-600" />
            <span>Cart ({liveCartCount})</span>
          </Link>
          <Link
            href="/dashboard/customer/checkout"
            className="px-3 py-1.5 rounded-md bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold transition"
          >
            Quick checkout
          </Link>
        </div>

        <Link
          href="/dashboard/customer/notifications"
          className="relative w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {notifBadge > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#7a1c44]" />
          )}
        </Link>

        <ProfileMenu
          subtitle="Customer"
          compact
          profileHref="/dashboard/customer/profile"
          profileLabel="My Profile"
        />
      </div>
    </header>
  );
}
