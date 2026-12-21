"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser } from "@/lib/session-fetch";

export interface AuthUser {
  id?: string;
  name?: string | null;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  avatarUrl?: string | null;
  profilePhotoUrl?: string | null;
}

export function getInitials(name?: string | null, fallback = "U"): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function formatRole(role?: string | null): string {
  const r = (role || "").trim().toLowerCase();
  if (r === "admin" || r === "administrator") return "Administrator";
  if (r === "dispatcher") return "Dispatcher";
  if (r === "vendor") return "Vendor";
  if (r === "driver") return "Driver";
  if (r === "courier") return "Courier";
  if (r === "customer") return "Customer";
  return "";
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch (err) {
    console.error("Logout API error:", err);
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("auth_user");
      localStorage.removeItem("selected_email");
      sessionStorage.clear();
      window.dispatchEvent(new CustomEvent("berry:profile-updated", { detail: null }));
      window.location.href = "/login";
    }
  }
}

const AUTH_USER_CACHE_TTL_MS = 60_000;

export function useAuthUser(clearOnUnauth = false) {
  // Always initialize to null for SSR/client hydration parity
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let hasFreshCache = false;
    try {
      const cached = localStorage.getItem("user");
      const cachedAt = Number(localStorage.getItem("user_cached_at") || 0);
      if (cached) {
        setUser(JSON.parse(cached));
        hasFreshCache = !!cachedAt && Date.now() - cachedAt < AUTH_USER_CACHE_TTL_MS;
      }
    } catch {}

    let active = true;
    const onProfileUpdated = (e: Event) => {
      const detail = (e as CustomEvent<AuthUser | null>).detail;
      if (active) {
        setUser(detail);
        try { localStorage.setItem("user_cached_at", String(Date.now())); } catch {}
      }
    };
    window.addEventListener("berry:profile-updated", onProfileUpdated);

    if (hasFreshCache) {
      setLoaded(true);
      return () => {
        active = false;
        window.removeEventListener("berry:profile-updated", onProfileUpdated);
      };
    }

    fetchCurrentUser()
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401 && clearOnUnauth && active) {
            setUser(null);
            localStorage.removeItem("user");
            localStorage.removeItem("user_cached_at");
          }
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        const me = data.user || data.data;
        if (me && (me.email || me.name || me.id)) {
          setUser(me);
          localStorage.setItem("user", JSON.stringify(me));
          localStorage.setItem("user_cached_at", String(Date.now()));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
      window.removeEventListener("berry:profile-updated", onProfileUpdated);
    };
  }, [clearOnUnauth]);

  const rawName = (user?.name || user?.fullName || "").trim();
  const displayName = rawName || (user?.email ? user.email.split("@")[0] : "");
  const avatarSrc = (user?.avatarUrl || user?.profilePhotoUrl || "").trim() || null;

  return {
    user,
    loaded,
    displayName,
    avatarSrc,
    roleLabel: formatRole(user?.role),
    initials: getInitials(displayName),
  };
}
