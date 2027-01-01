"use client";

import React from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface CustomerShellProps {
  children: React.ReactNode;
  cartItemCount?: number;
  notificationCount?: number;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
}

export default function CustomerShell({
  children,
  cartItemCount = 2,
  notificationCount = 0,
  searchValue,
  onSearchChange,
}: CustomerShellProps) {
  return (
    <div className="h-screen overflow-hidden bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 pt-16 h-screen flex flex-col min-w-0 overflow-hidden">
        <CustomerHeader
          cartItemCount={cartItemCount}
          notificationCount={notificationCount}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
        />
        <main className="flex-1 overflow-y-auto w-full">
          <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
