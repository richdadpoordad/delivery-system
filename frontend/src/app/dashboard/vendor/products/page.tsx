"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "inactive";
  icon: string;
}

const initialProducts: Product[] = [
  { id: "p1", name: "Double Berry Burger", category: "Burgers", price: 380, stock: 24, status: "active", icon: "🍔" },
  { id: "p2", name: "Margherita Wood-Fired Pizza", category: "Pizza", price: 520, stock: 14, status: "active", icon: "🍕" },
  { id: "p3", name: "Special Tibs Combo", category: "Ethiopian", price: 490, stock: 18, status: "active", icon: "🥘" },
  { id: "p4", name: "Strawberry Waffle", category: "Desserts", price: 260, stock: 6, status: "active", icon: "🧇" },
  { id: "p5", name: "Iced Vanilla Latte", category: "Coffee", price: 140, stock: 30, status: "inactive", icon: "🧋" },
];

export default function VendorProductsPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Burgers");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");

  const addProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    setProducts((prev) => [
      {
        id: `p-${Date.now()}`,
        name: newName.trim(),
        category: newCategory,
        price: Number(newPrice) || 0,
        stock: Number(newStock) || 10,
        status: "active",
        icon: "🍽️",
      },
      ...prev,
    ]);
    setNewName("");
    setNewPrice("");
    setNewStock("");
    setShowAdd(false);
  };

  const toggleStatus = (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "active" ? "inactive" : "active" }
          : p,
      ),
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const filtered = products.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <VendorShell
      breadcrumb="Products"
      title="Products & Catalog"
      subtitle="Add new items, update prices, and manage daily stock availability"
      actions={
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="px-4 py-2 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold shadow-sm transition"
        >
          + Add New Product
        </button>
      }
    >
      {showAdd && (
        <form
          onSubmit={addProduct}
          className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Product Name
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Berry Chicken Wrap"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
            >
              <option>Burgers</option>
              <option>Pizza</option>
              <option>Ethiopian</option>
              <option>Desserts</option>
              <option>Coffee</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Price (ETB)
            </label>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="350"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              required
            />
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              placeholder="Stock"
              className="w-20 px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-[#7a1c44] text-white text-xs font-semibold"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full max-w-sm px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#fdf2f8] flex items-center justify-center text-2xl shrink-0">
                {product.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {product.name}
                </div>
                <div className="text-xs text-slate-500">{product.category}</div>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className="font-extrabold text-[#7a1c44]">
                    ETB {product.price}
                  </span>
                  <span className="text-slate-500">Stock: {product.stock}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => toggleStatus(product.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  product.status === "active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {product.status === "active" ? "● Available" : "○ Hidden"}
              </button>
              <button
                type="button"
                onClick={() => deleteProduct(product.id)}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </VendorShell>
  );
}
