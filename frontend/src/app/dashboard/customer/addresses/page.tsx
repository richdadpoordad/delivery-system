"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useState } from "react";
import { MapPin, Home, Briefcase, Plus, Edit2, Trash2, Star, X, Save } from "lucide-react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string | null;
  city: string;
  subCity?: string | null;
  woreda?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isDefault: boolean;
}

const emptyForm = { label: "Home", line1: "", line2: "", city: "Addis Ababa", subCity: "", woreda: "", isDefault: false };

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiFetch("/api/addresses", { credentials: "include", cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || json?.message || "Failed to load addresses");
      setAddresses(Array.isArray(json?.data) ? json.data : []);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      if (!silent) setError(e.message || "Failed to load addresses");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 60000);
    return () => clearInterval(t);
  }, [load]);

  const openAdd = () => { setEditingId(null); setFormData(emptyForm); setShowModal(true); };
  const openEdit = (a: Address) => {
    setEditingId(a.id);
    setFormData({ label: a.label || "Home", line1: a.line1 || "", line2: a.line2 || "", city: a.city || "Addis Ababa", subCity: a.subCity || "", woreda: a.woreda || "", isDefault: !!a.isDefault });
    setShowModal(true);
  };

  const save = async () => {
    if (!formData.line1.trim()) { setError("Address line 1 is required"); return; }
    setSaving(true); setError(null);
    try {
      const url = editingId ? `/api/addresses/${editingId}` : "/api/addresses";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(formData) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || json?.message || "Failed to save address");
      setShowModal(false); setEditingId(null); setFormData(emptyForm);
      await load(true);
    } catch (e: any) { setError(e.message || "Failed to save address"); }
    finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    try {
      const res = await apiFetch(`/api/addresses/${id}`, { method: "DELETE", credentials: "include" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || json?.message || "Failed to delete address");
      await load(true);
    } catch (e: any) { setError(e.message || "Failed to delete address"); }
  };

  const setDefault = async (id: string) => {
    try {
      const res = await apiFetch(`/api/addresses/${id}/default`, { method: "PATCH", credentials: "include" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || json?.message || "Failed to set default");
      await load(true);
    } catch (e: any) { setError(e.message || "Failed to set default"); }
  };

  const iconFor = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("work") || l.includes("office")) return <Briefcase size={20} />;
    return <Home size={20} />;
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1100px] w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">My Addresses</h1>
              <p className="mt-1 text-sm text-slate-500">Real-time saved delivery addresses.{lastUpdated ? ` Updated ${lastUpdated.toLocaleTimeString()}` : ""}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => load(false)} className="px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50">Refresh</button>
              <button onClick={openAdd} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-sm font-semibold"><Plus size={16}/>Add Address</button>
            </div>
          </div>

          {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

          {loading ? (
            <div className="space-y-3">{Array.from({length:3}).map((_,i)=><div key={i} className="h-28 rounded-xl bg-[#6675A5] border border-slate-200 animate-pulse"/>)}</div>
          ) : addresses.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-[#6675A5] p-10 text-center">
              <MapPin className="mx-auto text-slate-300 mb-3" size={40} />
              <h2 className="font-semibold">No saved addresses</h2>
              <p className="mt-2 text-sm text-slate-500">Add your delivery address to make checkout faster.</p>
              <button onClick={openAdd} className="mt-4 px-4 py-2 rounded-lg bg-[#282C4B] text-white text-sm font-semibold">Add Address</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((a) => (
                <div key={a.id} className={`rounded-xl border bg-[#6675A5] p-5 shadow-sm ${a.isDefault ? "border-[#282C4B]" : "border-slate-200"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`p-3 rounded-xl ${a.isDefault ? "bg-[#282C4B] text-white" : "bg-slate-100 text-slate-700"}`}>{iconFor(a.label)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-900">{a.label || "Address"}</h3>
                          {a.isDefault && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold"><Star size={10}/>Default</span>}
                        </div>
                        <p className="text-sm text-slate-700 mt-1">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                        <p className="text-xs text-slate-500 mt-1">{[a.subCity, a.woreda ? `Woreda ${a.woreda}` : null, a.city].filter(Boolean).join(", ")}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {!a.isDefault && <button onClick={() => setDefault(a.id)} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Set default</button>}
                    <button onClick={() => openEdit(a)} className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1"><Edit2 size={13}/>Edit</button>
                    <button onClick={() => remove(a.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1"><Trash2 size={13}/>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-lg bg-[#6675A5] rounded-2xl border border-slate-200 shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit Address" : "Add Address"}</h2>
                  <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><X size={18}/></button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Label</label>
                    <select value={formData.label} onChange={(e) => setFormData({ ...formData, label: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-sm">
                      <option>Home</option><option>Work</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Address line 1 *</label>
                    <input value={formData.line1} onChange={(e) => setFormData({ ...formData, line1: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="Street, building, area" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Address line 2</label>
                    <input value={formData.line2} onChange={(e) => setFormData({ ...formData, line2: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="Apartment, landmark (optional)" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Sub-city</label>
                      <input value={formData.subCity} onChange={(e) => setFormData({ ...formData, subCity: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="Bole" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Woreda</label>
                      <input value={formData.woreda} onChange={(e) => setFormData({ ...formData, woreda: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" placeholder="03" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                    <input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={formData.isDefault} onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })} />
                    Set as default address
                  </label>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
                  <button onClick={save} disabled={saving} className="px-4 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2"><Save size={15}/>{saving ? "Saving..." : "Save Address"}</button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
