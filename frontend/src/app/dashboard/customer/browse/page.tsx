'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Store, Heart } from 'lucide-react';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';
import { addToCustomerCart, getCustomerCartCount } from '@/lib/customer-store';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

interface CatalogProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  isAvailable: boolean;
  category?: { id: string; name: string } | null;
  vendor?: { id: string; storeName: string; logoUrl?: string | null; rating?: number; isOpen?: boolean } | null;
  vendorId?: string;
}

export default function BrowsePage() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [cartCount, setCartCount] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [favIds, setFavIds] = useState<string[]>([]);

  const favKey = () => {
    try { const u = localStorage.getItem('user'); const id = u ? JSON.parse(u)?.id : null; return `berry:favorites:${id || 'guest'}`; } catch { return 'berry:favorites:guest'; }
  };
  const loadFavs = () => { try { const v = JSON.parse(localStorage.getItem(favKey()) || '[]'); setFavIds(Array.isArray(v)?v:[]);} catch { setFavIds([]);} };
  const toggleFav = (id: string) => {
    const next = favIds.includes(id) ? favIds.filter(x=>x!==id) : [...favIds, id];
    setFavIds(next);
    try { localStorage.setItem(favKey(), JSON.stringify(next)); } catch {}
  };

  useEffect(() => {
    setCartCount(getCustomerCartCount());
    const onStore = () => setCartCount(getCustomerCartCount());
    window.addEventListener('berry:customer-store', onStore);
    return () => window.removeEventListener('berry:customer-store', onStore);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = search.trim()
      ? `berry:customer:browse:q:${search.trim().toLowerCase()}`
      : 'berry:customer:browse:v1';
    const cached = readFastCache<CatalogProduct[]>(cacheKey);
    if (cached && cached.length > 0) {
      setProducts(cached);
      setLoading(false);
    }
    async function load() {
      if (!cached) setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ limit: '60' });
        if (search.trim()) params.set('q', search.trim());
        const res = await apiFetch(`/api/catalog/products?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load menu');
        const list = Array.isArray(data.data) ? data.data : [];
        if (!cancelled) {
          setProducts(list);
          writeFastCache(cacheKey, list);
        }
      } catch (e: any) {
        if (!cancelled && !cached) setError(e.message || 'Failed to load products');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    const t = setTimeout(load, search ? 350 : 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [search]);

  // Auto-refresh browse (real-time catalog updates)
  useEffect(() => {
    const t = setInterval(() => {
      apiFetch('/api/catalog/products?limit=120'+ (search ? '&search='+ encodeURIComponent(search) : ''), { credentials: 'include' })
        .then(r => r.json().then(j => ({ok:r.ok,j})))
        .then(({ok,j}) => { if(ok) setProducts(Array.isArray(j.data)?j.data:[]); })
        .catch(() => {});
    }, 20000);
    return () => clearInterval(t);
  }, [search]);

  const categories = useMemo(() => {
    const set = new Map<string, number>();
    products.forEach((p) => {
      const name = p.category?.name || 'Other';
      set.set(name, (set.get(name) || 0) + 1);
    });
    return Array.from(set.entries());
  }, [products]);

  const filtered = useMemo(() => {
    if (category === 'all') return products;
    return products.filter((p) => (p.category?.name || 'Other') === category);
  }, [products, category]);

  const addToCart = (p: CatalogProduct) => {
    const vendorId = p.vendorId || (p.vendor as any)?.id;
    if (!vendorId) return;
    addToCustomerCart({
      id: p.id,
      productId: p.id,
      vendorId,
      name: p.name,
      vendor: p.vendor?.storeName || 'Vendor',
      price: p.discountPrice ?? p.price,
      image: p.imageUrl || p.imageUrls?.[0] || '',
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader cartItemCount={cartCount} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Browse Menu</h1>
              <p className="text-sm text-slate-500">
                Real dishes from local vendors â€” tap + to add to your cart
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishesâ€¦"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-[#6675A5] text-sm"
              />
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setCategory('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                  category === 'all'
                    ? 'bg-[#282C4B] text-white'
                    : 'bg-[#6675A5] border border-slate-200 text-slate-600'
                }`}
              >
                All
              </button>
              {categories.map(([name, count]) => (
                <button
                  key={name}
                  onClick={() => setCategory(name)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                    category === name
                      ? 'bg-[#282C4B] text-white'
                      : 'bg-[#6675A5] border border-slate-200 text-slate-600'
                  }`}
                >
                  {name} ({count})
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-56 rounded-2xl bg-[#6675A5] border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-2xl p-6 text-center">
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-[#6675A5] rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
              <Store className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              No dishes found. Try another search or check back later.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((p) => {
                const price = p.discountPrice ?? p.price;
                const img = p.imageUrl || p.imageUrls?.[0];
                return (
                  <div
                    key={p.id}
                    className="bg-[#6675A5] rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="h-36 bg-slate-100 relative">
                      {img ? (
                        <img src={img} alt={p.name} loading="lazy"decoding="async"className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl"></div>
                      )}
                      {p.discountPrice != null && p.discountPrice < p.price && (
                        <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          SALE
                        </span>
                      )}
                      <button onClick={() => toggleFav(p.id)} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-[#6675A5] flex items-center justify-center shadow"title="Save favorite">
                        <Heart className={`w-4 h-4 ${favIds.includes(p.id) ? 'fill-rose-500 text-rose-500' : 'text-slate-500'}`} />
                      </button>
                    </div>
                    <div className="p-3 flex-1 flex flex-col">
                      <div className="text-sm font-bold text-slate-900 line-clamp-1">{p.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {p.vendor?.storeName || 'Vendor'}
                        {p.category?.name ? ` Â· ${p.category.name}` : ''}
                      </div>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <span className="font-extrabold text-[#282C4B] text-sm">ETB {price}</span>
                        <button
                          onClick={() => addToCart(p)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition ${
                            addedId === p.id
                              ? 'bg-emerald-500'
                              : 'bg-[#282C4B] hover:bg-[#1E213A]'
                          }`}
                          title="Add to cart"
                        >
                          {addedId === p.id ? '' : <Plus className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
