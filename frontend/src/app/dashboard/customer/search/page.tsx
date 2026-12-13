"use client";

import React, { useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState("all");

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">Search</h1>

          <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for vendors, food, groceries..."
                className="w-full px-6 py-4 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg"
              />
            </div>

            <div className="flex gap-3 mb-6">
              {["all", "food", "groceries", "pharmacy"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSearchType(type)}
                  className={`px-6 py-2 rounded-xl font-semibold text-sm capitalize transition-all ${
                    searchType === type
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {!searchQuery ? (
              <div className="text-center py-12 text-slate-500">
                <p className="text-6xl mb-4">🔍</p>
                <p className="text-lg font-semibold">Start searching</p>
                <p className="text-sm">Find vendors, products, and more</p>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <p>Searching for "{searchQuery}"...</p>
              </div>
            )}
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
