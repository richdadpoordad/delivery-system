"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CustomerShell from "@/components/dashboard/CustomerShell";
import { apiFetch } from "@/lib/api-fetch";
import { Settings, Bell, Shield, Globe, Trash2, CheckCircle2, LogOut } from "lucide-react";

const PREFS_KEY = "berry:customer:prefs:v1";

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    newVendors: false,
  });
  const [language, setLanguage] = useState("ENGLISH");
  const [currency, setCurrency] = useState("ETB");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.language) setLanguage(parsed.language);
        if (parsed.currency) setCurrency(parsed.currency);
      }
    } catch {}
  }, []);

  const persistPrefs = (nextNotifs = notifications, nextLang = language, nextCur = currency) => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ notifications: nextNotifs, language: nextLang, currency: nextCur }),
      );
    } catch {}
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      persistPrefs(next, language, currency);
      return next;
    });
    setFeedback({ type: "success", text: "Notification preference saved." });
  };

  const handleSaveRegion = async (nextLang: string, nextCur: string) => {
    setLanguage(nextLang);
    setCurrency(nextCur);
    persistPrefs(notifications, nextLang, nextCur);
    setSaving(true);
    try {
      await apiFetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ language: nextLang }),
      });
      setFeedback({ type: "success", text: "Language and region preferences updated." });
    } catch {
      setFeedback({ type: "success", text: "Preferences saved locally." });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutAllDevices = async () => {
    try {
      await apiFetch("/api/sessions/logout-all", {
        method: "POST",
        credentials: "include",
      });
    } catch {}
    localStorage.removeItem("access_token");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("user_role");
    window.location.href = "/login";
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await apiFetch("/api/auth/account", {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || json?.error || "Could not delete account.");
      }
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = "/";
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Failed to delete account." });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <CustomerShell>
      <div className="max-w-4xl space-y-5">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#282C4B]" />
          <span>Settings</span>
        </h1>

        {feedback && (
          <div
            role="status"
            className={`p-3.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {feedback.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#282C4B]" />
            <span>Notification Preferences</span>
          </h3>
          <div className="space-y-3">
            {Object.entries(notifications).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-medium text-slate-700 capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={value}
                  aria-label={`Toggle ${key}`}
                  onClick={() => toggleNotification(key as keyof typeof notifications)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    value ? "bg-[#282C4B]" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      value ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#282C4B]" />
            <span>Account Security</span>
          </h3>
          <div className="space-y-3">
            <Link
              href="/dashboard/customer/profile"
              className="w-full block text-left p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border border-slate-100"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">Change Password &amp; Profile Security</span>
                <span className="text-[#282C4B] font-bold">→</span>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleSignOutAllDevices}
              className="w-full text-left p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border border-slate-100 flex items-center justify-between"
            >
              <span className="font-medium text-slate-700 flex items-center gap-2">
                <LogOut className="w-4 h-4 text-slate-500" />
                <span>Sign out of all devices</span>
              </span>
              <span className="text-[#282C4B] font-bold">→</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#282C4B]" />
            <span>Language &amp; Region {saving ? "(Saving...)" : ""}</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label htmlFor="pref-language" className="text-sm font-medium text-slate-700 mb-2 block">
                Language
              </label>
              <select
                id="pref-language"
                value={language}
                onChange={(e) => handleSaveRegion(e.target.value, currency)}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white focus:border-[#282C4B] focus:outline-none text-sm"
              >
                <option value="ENGLISH">English</option>
                <option value="AMHARIC">Amharic</option>
                <option value="SWAHILI">Swahili</option>
              </select>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label htmlFor="pref-currency" className="text-sm font-medium text-slate-700 mb-2 block">
                Currency
              </label>
              <select
                id="pref-currency"
                value={currency}
                onChange={(e) => handleSaveRegion(language, e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white focus:border-[#282C4B] focus:outline-none text-sm"
              >
                <option value="ETB">ETB (Ethiopian Birr)</option>
                <option value="KES">KES (Kenyan Shilling)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border-2 border-rose-200 shadow-sm">
          <h3 className="font-bold text-rose-600 mb-2 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            <span>Danger Zone</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Permanently deactivate or delete your account and sign out across all sessions.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full p-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-xl transition-colors text-sm"
            >
              Delete Account
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="flex-1 p-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm"
              >
                {deleting ? "Deleting..." : "Confirm Account Deletion"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}
