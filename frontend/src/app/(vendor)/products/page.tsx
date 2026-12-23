"use client";

export const dynamic = 'force-dynamic';
import React, { useState } from "react";
import TopBar from "@/components/dashboard/TopBar";
import StatCard from "@/components/dashboard/StatCard";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  orders: number;
  icon: string;
};

const initialProducts: Product[] = [
  {
    id: "1",
    name: "Firehouse Special Pizza",
    category: "Pizza",
    price: 280,
    available: true,
    orders: 124,
    icon: "ðŸ•",
  },
  {
    id: "2",
    name: "BBQ Chicken Pizza",
    category: "Pizza",
    price: 260,
    available: true,
    orders: 98,
    icon: "ðŸ•",
  },
  {
    id: "3",
    name: "Margherita",
    category: "Pizza",
    price: 220,
    available: false,
    orders: 67,
    icon: "ðŸ•",
  },
  {
    id: "4",
    name: "Garlic Bread",
    category: "Sides",
    price: 80,
    available: true,
    orders: 210,
    icon: "ðŸ¥–",
  },
  {
    id: "5",
    name: "Caesar Salad",
    category: "Salads",
    price: 150,
    available: true,
    orders: 45,
    icon: "ðŸ¥—",
  },
  {
    id: "6",
    name: "Coca-Cola 500ml",
    category: "Drinks",
    price: 40,
    available: true,
    orders: 310,
    icon: "ðŸ¥¤",
  },
  {
    id: "7",
    name: "Cheesecake Slice",
    category: "Desserts",
    price: 120,
    available: false,
    orders: 33,
    icon: "ðŸ°",
  },
];

export default function VendorProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Partial<Product>>({});

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  function toggleAvailability(id: string) {
    setProducts((ps) =>
      ps.map((p) => (p.id === id ? { ...p, available: !p.available } : p)),
    );
  }

  function openNew() {
    setEditItem({
      name: "",
      category: "",
      price: 0,
      available: true,
      icon: "ðŸ½ï¸",
    });
    setShowModal(true);
  }

  function saveProduct() {
    if (!editItem.name) return;
    if (editItem.id) {
      setProducts((ps) =>
        ps.map((p) =>
          p.id === editItem.id ? ({ ...p, ...editItem } as Product) : p,
        ),
      );
    } else {
      setProducts((ps) => [
        ...ps,
        { ...editItem, id: Date.now().toString(), orders: 0 } as Product,
      ]);
    }
    setShowModal(false);
  }

  return (
    <div className="min-h-full bg-white">
      <TopBar
        title="Products"
        subtitle="Manage your menu"
        actions={
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-sm hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-sm"
          >
            + Add Product
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Products"
            value={products.length}
            icon="ðŸ½ï¸"
            color="violet"
          />
          <StatCard
            label="Available"
            value={products.filter((p) => p.available).length}
            icon="âœ…"
            color="emerald"
            trend={{ value: "2 new", up: true }}
          />
          <StatCard
            label="Unavailable"
            value={products.filter((p) => !p.available).length}
            icon="â¸ï¸"
            color="amber"
          />
          <StatCard
            label="Total Orders"
            value={products.reduce((s, p) => s + p.orders, 0)}
            icon="ðŸ“¦"
            color="pink"
            trend={{ value: "18%", up: true }}
          />
        </div>

        {/* Search + table */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                ðŸ”
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search productsâ€¦"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 transition-all"
              />
            </div>
            <select className="h-10 px-3 rounded-xl border border-gray-700 bg-gray-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-300">
              <option>All categories</option>
              {[...new Set(products.map((p) => p.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-800 border-b border-gray-800">
                  {[
                    "Product",
                    "Category",
                    "Price",
                    "Orders",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-800/60 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gray-800 flex items-center justify-center text-lg flex-shrink-0">
                          {p.icon}
                        </div>
                        <span className="text-sm font-semibold text-white truncate max-w-[160px]">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium bg-gray-800 text-gray-400 px-2 py-1 rounded-lg">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white">
                      ETB {p.price}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {p.orders}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleAvailability(p.id)}
                        className={`relative inline-flex h-6 w-11 rounded-full border-2 transition-all duration-200 ${p.available ? "bg-emerald-500 border-emerald-500" : "bg-gray-700 border-gray-700"}`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${p.available ? "left-5" : "left-0.5"}`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditItem(p);
                            setShowModal(true);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-400 hover:bg-gray-800 transition-colors text-sm"
                        >
                          âœï¸
                        </button>
                        <button
                          onClick={() =>
                            setProducts((ps) => ps.filter((x) => x.id !== p.id))
                          }
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors text-sm"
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
      </div>

      {/* â”€â”€ Add/Edit modal â”€â”€ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-white">
                {editItem.id ? "Edit Product" : "New Product"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-gray-800 text-gray-400 transition-colors"
              >
                âœ•
              </button>
            </div>

            {[
              {
                label: "Product Name",
                key: "name",
                type: "text",
                placeholder: "e.g. Margherita Pizza",
              },
              {
                label: "Category",
                key: "category",
                type: "text",
                placeholder: "e.g. Pizza, Drinksâ€¦",
              },
              {
                label: "Price (ETB)",
                key: "price",
                type: "number",
                placeholder: "0",
              },
              {
                label: "Icon/Emoji",
                key: "icon",
                type: "text",
                placeholder: "ðŸ•",
              },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5">
                  {f.label}
                </label>
                <input
                  type={f.type}
                  placeholder={f.placeholder}
                  value={(editItem as any)[f.key] ?? ""}
                  onChange={(e) =>
                    setEditItem((prev) => ({
                      ...prev,
                      [f.key]:
                        f.type === "number" ? +e.target.value : e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-700 bg-gray-800 text-sm text-white focus:outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 h-11 rounded-xl border-2 border-gray-700 text-gray-300 font-semibold text-sm hover:border-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveProduct}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-sm hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-sm"
              >
                {editItem.id ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
