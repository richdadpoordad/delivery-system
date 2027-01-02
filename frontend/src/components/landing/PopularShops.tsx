"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import {
  Clock,
  MapPin,
  Star,
  ArrowRight,
  Sparkles,
  Search,
  Copy,
  Check,
  ShoppingBag,
  Plus,
  Minus,
  X,
} from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  desc: string;
  imageUrl?: string | null;
}

interface Shop {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  rating: number;
  reviews: string;
  distanceKm: number;
  etaMin: number;
  etaLabel: string;
  badge: string;
  image: string;
  accent: string;
  menu: MenuItem[];
}

interface LivePromo {
  code: string;
  description?: string | null;
  discountType: string;
  discountValue: number;
  minOrderAmount?: number | null;
}

const DEFAULT_SHOP_IMAGE = "/images/placeholder-food.png";

export default function PopularShops() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [livePromo, setLivePromo] = useState<LivePromo | null>(null);
  const [loadingShops, setLoadingShops] = useState(true);
  const [shopsError, setShopsError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "eta" | "distance">("rating");
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [copiedPromo, setCopiedPromo] = useState(false);

  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [cart, setCart] = useState<Record<string, { item: MenuItem; shopName: string; qty: number }>>({});
  const [cartHydrated, setCartHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const loadMarketplace = async () => {
      try {
        setLoadingShops(true);
        setShopsError(null);
        const res = await fetch("/api/products/marketplace", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Failed to load marketplace");
        }
        const rawVendors = Array.isArray(json?.data?.vendors) ? json.data.vendors : [];
        const rawPromos = Array.isArray(json?.data?.promos) ? json.data.promos : [];

        const mapped: Shop[] = rawVendors.map((v: any) => {
          const prep = Number(v.avgPrepTime) || 25;
          const fee = Number(v.deliveryFee) || 0;
          const products = Array.isArray(v.products) ? v.products : [];
          const firstProductImg = products.find((p: any) => p?.imageUrl)?.imageUrl;
          return {
            id: String(v.id),
            name: String(v.storeName || "Local Store"),
            category: String(v.category || "General"),
            categoryLabel: `${v.category || "Marketplace"}${v.city ? ` • ${v.city}` : ""}`,
            rating: Number(v.rating) || 5.0,
            reviews: `${Number(v.totalOrders) || 0} orders`,
            distanceKm: 2.0,
            etaMin: prep,
            etaLabel: `${prep}-${prep + 10} min`,
            badge: fee === 0 ? "Free Delivery" : v.isFeatured ? "Featured" : "Open Now",
            image: v.bannerUrl || v.logoUrl || firstProductImg || DEFAULT_SHOP_IMAGE,
            accent: "bg-[#e8f4fa] text-[#282C4B]",
            menu: products.map((p: any) => ({
              id: String(p.id),
              name: String(p.name),
              price: Number(p.discountPrice ?? p.price ?? 0),
              desc: String(p.description || "Freshly prepared for delivery"),
              imageUrl: p.imageUrl || null,
            })),
          };
        });

        if (active) {
          setShops(mapped);
          setLivePromo(rawPromos[0] || null);
        }
      } catch (err: any) {
        if (active) {
          setShops([]);
          setShopsError(err?.message || "Unable to load live marketplace stores.");
        }
      } finally {
        if (active) setLoadingShops(false);
      }
    };
    loadMarketplace();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("berry_preview_cart");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const next: Record<string, { item: MenuItem; shopName: string; qty: number }> = {};
          for (const entry of parsed) {
            if (entry?.item?.id) next[entry.item.id] = { item: entry.item, shopName: entry.shopName || "", qty: Number(entry.qty) || 0 };
          }
          setCart(next);
        }
      }
    } catch {}
    setCartHydrated(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedAddress = localStorage.getItem("delivery_address");
    if (savedAddress) setDeliveryAddress(savedAddress);

    const onSetAddress = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setDeliveryAddress(detail);
    };
    const onFilterCategory = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setActiveCategory(detail);
    };

    window.addEventListener("berry:set-address", onSetAddress);
    window.addEventListener("berry:filter-category", onFilterCategory);
    return () => {
      window.removeEventListener("berry:set-address", onSetAddress);
      window.removeEventListener("berry:filter-category", onFilterCategory);
    };
  }, []);

  const categories = useMemo(() => {
    const dynamicCats = Array.from(
      new Set(shops.map((s) => s.category).filter(Boolean))
    );
    return ["All", ...dynamicCats];
  }, [shops]);

  const filteredShops = useMemo(() => {
    return shops
      .filter((s) => {
        const matchesCat =
          activeCategory === "All" ||
          s.category.toLowerCase() === activeCategory.toLowerCase();
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.categoryLabel.toLowerCase().includes(q) ||
          s.menu.some((m) => m.name.toLowerCase().includes(q));
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "eta") return a.etaMin - b.etaMin;
        return a.distanceKm - b.distanceKm;
      });
  }, [shops, activeCategory, searchQuery, sortBy]);

  const handleCopyPromo = () => {
    if (!livePromo?.code) return;
    navigator.clipboard?.writeText(livePromo.code);
    setCopiedPromo(true);
    setTimeout(() => setCopiedPromo(false), 2000);
  };

  const updateCart = (item: MenuItem, shopName: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[item.id];
      const nextQty = (existing?.qty || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: { item, shopName, qty: nextQty } };
    });
  };

  const cartEntries = Object.values(cart);
  const cartCount = cartEntries.reduce((sum, entry) => sum + entry.qty, 0);
  const cartSubtotal = cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);

  useEffect(() => {
    if (typeof window === "undefined" || !cartHydrated) return;
    localStorage.setItem("berry_preview_cart", JSON.stringify(Object.values(cart)));
    window.dispatchEvent(new Event("berry-cart-updated"));
  }, [cart, cartHydrated]);

  const handleProceedToCheckout = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("berry_preview_cart", JSON.stringify(cartEntries));
      window.location.href = "/register";
    }
  };

  return (
    <section id="popular-shops" className="py-16 bg-[#f8f9fb] border-y border-slate-200/70">
      <Container>
        {livePromo && (
          <div className="mb-10 rounded-3xl bg-[#282C4B] text-white p-6 sm:p-8 shadow-lg shadow-[#282C4B]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Marketplace Deal</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {livePromo.discountType === "PERCENT"
                  ? `${livePromo.discountValue}% OFF`
                  : `ETB ${livePromo.discountValue} OFF`}{" "}
                {livePromo.description ? `— ${livePromo.description}` : "on Verified Stores!"}
              </h2>
              <p className="text-sm sm:text-base text-sky-100 flex flex-wrap items-center gap-2">
                <span>Use promo code</span>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-[#282C4B] font-extrabold tracking-wide text-sm hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  <span>{livePromo.code}</span>
                  {copiedPromo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <span>{copiedPromo ? "Copied to clipboard!" : "at checkout."}</span>
              </p>
            </div>
            <Link
              href="/register"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-[#282C4B] hover:bg-sky-50 font-bold text-sm shadow-md transition-all"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#282C4B]">
                Customer Favorites
              </p>
              {deliveryAddress && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e8f4fa] border border-sky-200 text-[11px] font-semibold text-[#282C4B]">
                  <MapPin className="w-3 h-3" />
                  Delivering to: {deliveryAddress}
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Popular Nearby Restaurants &amp; Shops
            </h2>
          </div>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#282C4B] hover:bg-[#1E213A] text-white text-sm font-bold shadow-md transition-all cursor-pointer self-start lg:self-auto"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                Cart ({cartCount}) - ETB {cartSubtotal.toFixed(0)} - Checkout
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#282C4B] text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-sky-200 hover:text-[#282C4B]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shops or dishes..."
                className="pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#282C4B]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort restaurants"
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#282C4B]"
            >
              <option value="rating">Sort: Top Rated</option>
              <option value="eta">Sort: Fastest ETA</option>
              <option value="distance">Sort: Nearest</option>
            </select>
          </div>
        </div>

        {loadingShops ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm animate-pulse">
                <div className="h-44 bg-slate-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : shopsError ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
            <p className="text-rose-700 font-semibold mb-2">{shopsError}</p>
            <p className="text-xs text-slate-500">Live stores load directly from the marketplace database.</p>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="text-slate-700 font-semibold mb-2">
              {shops.length === 0
                ? "No verified stores are live yet. Vendors can register and publish products to appear here."
                : `No matching shops found for "${searchQuery}".`}
            </p>
            {shops.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="text-xs font-bold text-[#282C4B] underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredShops.map((shop) => (
              <button
                key={shop.id}
                type="button"
                onClick={() => setSelectedShop(shop)}
                className="text-left group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={shop.image}
                    alt={shop.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[#282C4B] border border-sky-200 text-[11px] font-bold shadow-sm">
                    {shop.badge}
                  </span>
                </div>
                <div className="p-5 w-full">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#282C4B] transition-colors">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {shop.categoryLabel}
                  </p>
                  <div className="w-full mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-medium">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {shop.rating.toFixed(1)}
                      <span className="text-slate-400 font-normal">({shop.reviews})</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {shop.distanceKm} km
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#282C4B]" />
                      {shop.etaLabel}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </Container>

      {selectedShop && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedShop(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-[#e8f4fa]/60">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white border border-sky-200 shrink-0">
                  <img src={selectedShop.image} alt={selectedShop.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{selectedShop.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedShop.rating.toFixed(1)} rating • {selectedShop.etaLabel} • {selectedShop.badge}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShop(null)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              {selectedShop.menu.map((item) => {
                const qty = cart[item.id]?.qty || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200/80 hover:border-sky-200 transition-colors"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      <p className="text-sm font-extrabold text-[#282C4B] mt-1.5">ETB {item.price}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {qty > 0 ? (
                        <div className="flex items-center gap-2 bg-[#e8f4fa] border border-sky-200 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateCart(item, selectedShop.name, -1)}
                            className="w-6 h-6 rounded-lg bg-white text-[#282C4B] flex items-center justify-center cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-slate-900 min-w-[16px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCart(item, selectedShop.name, 1)}
                            className="w-6 h-6 rounded-lg bg-[#282C4B] text-white flex items-center justify-center cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateCart(item, selectedShop.name, 1)}
                          className="px-3.5 py-2 rounded-xl bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  {cartCount} item{cartCount === 1 ? "" : "s"} in cart
                </p>
                <p className="text-base font-extrabold text-slate-900">ETB {cartSubtotal.toFixed(0)}</p>
              </div>
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="px-5 py-3 rounded-xl bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>{cartCount > 0 ? "Checkout & Order" : "Sign Up to Order"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
