"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useEffect, useRef, useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

interface Product {
  id: string;
  name: string;
  description?: string;
  category?: { name?: string } | string | null;
  price: number;
  discountPrice?: number | null;
  stock: number;
  imageUrl?: string | null;
  isAvailable: boolean;
  createdAt?: string;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  try {
    const token = localStorage.getItem("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  } catch {}
  return headers;
}

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function categoryName(p: Product): string {
  if (typeof p.category === "string") return p.category;
  return p.category?.name || "Menu";
}

export default function VendorProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const VENDOR_PRODUCTS_CACHE_KEY = 'berry:vendor:products:v1';

  const loadProducts = async (opts?: { silent?: boolean }) => {
    let hadCache = false;
    if (!opts?.silent) {
      try { const raw = sessionStorage.getItem(VENDOR_PRODUCTS_CACHE_KEY); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed?.products)) { setProducts(parsed.products); hadCache = true; } } } catch {}
      if (!hadCache) setLoading(true);
    }
    setError(null);
    try {
      const res = await apiFetch("/api/vendor/products", { headers: authHeaders(), credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to load products");
      const next = data.products || [];
      setProducts(next);
      try { sessionStorage.setItem(VENDOR_PRODUCTS_CACHE_KEY, JSON.stringify({ ts: Date.now(), products: next })); } catch {}
    } catch (e: any) {
      if (!hadCache) setError(e.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    apiFetch("/api/products/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.data || d.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.");
      return;
    }
    setNewImage(file);
    setNewImagePreview(URL.createObjectURL(file));
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    setSaving(true);
    setError(null);
    try {
      let imageUrl: string | undefined;
      if (newImage) {
        const dataUri = await fileToDataUri(newImage);
        const upRes = await apiFetch("/api/uploads/image", {
          method: "POST",
          headers: authHeaders(),
          credentials: "include",
          body: JSON.stringify({ file: dataUri }),
        });
        const upData = await upRes.json();
        if (upRes.ok && upData?.data?.url) {
          imageUrl = upData.data.url;
        } else {
          setError(upData?.message || "Image upload failed â€” product will be saved without a photo.");
        }
      }

      const res = await apiFetch("/api/vendor/products", {
        method: "POST",
        headers: authHeaders(),
        credentials: "include",
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim() || undefined,
          price: Number(newPrice) || 0,
          stock: Number(newStock) || 0,
          imageUrl,
          imageUrls: imageUrl ? [imageUrl] : [],
          categoryId: newCategory || undefined,
          tags: [],
          isAvailable: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to create product");

      setNewName("");
      setNewDescription("");
      setNewCategory("");
      setNewPrice("");
      setNewStock("");
      setNewImage(null);
      setNewImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setShowAdd(false);
      await loadProducts();
    } catch (e: any) {
      setError(e.message || "Failed to create product");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (p: Product) => {
    try {
      const res = await apiFetch(`/api/vendor/products/${p.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        credentials: "include",
        body: JSON.stringify({ isAvailable: !p.isAvailable }),
      });
      if (res.ok) await loadProducts();
    } catch {}
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    try {
      const res = await apiFetch(`/api/vendor/products/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
        credentials: "include",
      });
      if (res.ok) await loadProducts();
    } catch {}
  };

  const filtered = products.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      categoryName(p).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <VendorShell
      breadcrumb="Products"
      title="Products & Catalog"
      subtitle="Add food items with photos â€” customers can order them instantly from the app"
      actions={
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="px-4 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold shadow-sm transition"
        >
          + Add New Product
        </button>
      }
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={addProduct}
          className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Product Name *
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
                Food Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Price (ETB) *
              </label>
              <input
                type="number"
                min="0"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="350"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Stock (0 = unlimited)
              </label>
              <input
                type="number"
                min="0"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="10"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Description
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={2}
              placeholder="Short description customers will seeâ€¦"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Product Photo
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {newImagePreview ? "Change Photo" : "Upload Photo"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />
              {newImagePreview && (
                <img loading="lazy"decoding="async"
                  src={newImagePreview}
                  alt="Preview"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                />
              )}
              {newImage && <span className="text-[11px] text-slate-500">{newImage.name}</span>}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#282C4B] text-white text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Savingâ€¦" : "Save Product"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-4 shadow-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full max-w-sm px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading your menuâ€¦</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          No products yet. Add your first food item so customers can order it!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-4 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                {p.imageUrl ? (
                  <img loading="lazy"decoding="async"
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#eff6ff] flex items-center justify-center text-2xl shrink-0">
                    
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{p.name}</div>
                  <div className="text-xs text-slate-500">{categoryName(p)}</div>
                  <div className="flex items-center gap-3 mt-2 text-xs">
                    <span className="font-extrabold text-[#282C4B]">ETB {p.discountPrice ?? p.price}</span>
                    <span className="text-slate-500">Stock: {p.stock || "âˆž"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => toggleStatus(p)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    p.isAvailable
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {p.isAvailable ? "â— Available" : "â—‹ Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </VendorShell>
  );
}
