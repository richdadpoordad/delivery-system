"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  requestOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    isLoading: true,
  });

  const fetchProfile = useCallback(async (token?: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    let res = await fetch(`${API}/api/auth/me`, {
      headers,
      credentials: "include",
    });

    // Transparently renew expired JWT session using HttpOnly refresh_token cookie
    if (res.status === 401) {
      const refreshRes = await fetch(`${API}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (refreshRes.ok) {
        res = await fetch(`${API}/api/auth/me`, { 
          headers,
          credentials: "include" 
        });
      }
    }

    if (!res.ok) throw new Error("Unauthorised");
    const json = await res.json();
    const user = (json.user || json.data) as User | null;
    if (!user) throw new Error("Unauthorised");
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
      window.dispatchEvent(new CustomEvent("berry:profile-updated", { detail: user }));
    }
    setState({ user, accessToken: token || null, isLoading: false });
  }, []);

  // Hydrate from HttpOnly JWT cookie session (and optional localStorage fallback) on mount
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    fetchProfile(token).catch(() => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setState({ user: null, accessToken: null, isLoading: false });
    });
  }, [fetchProfile]);

  const requestOtp = useCallback(async (phone: string) => {
    const res = await fetch(`${API}/api/auth/request-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message ?? "Failed to send OTP");
    }
  }, []);

  const verifyOtp = useCallback(
    async (phone: string, otp: string) => {
      const res = await fetch(`${API}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message ?? "Invalid OTP");
      }
      const json = await res.json();
      const { accessToken, refreshToken } = json.data as {
        accessToken: string;
        refreshToken: string;
      };
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("refresh_token", refreshToken);
      await fetchProfile(accessToken);
    },
    [fetchProfile],
  );

  const logout = useCallback(async () => {
    try {
      await fetch(`${API}/api/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        credentials: "include",
      }).catch((err) => {
        console.error("Logout failed:", err);
      });
    } finally {
      // Always clear client-side data, even if backend call fails
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("auth_user");
      sessionStorage.clear();

      // Update state
      setState({ user: null, accessToken: null, isLoading: false });

      // Redirect to login page
      window.location.href = "/login";
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, requestOtp, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
