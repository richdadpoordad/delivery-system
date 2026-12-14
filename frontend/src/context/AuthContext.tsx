"use client";

/**
 * AuthContext - Legacy Compatibility Layer
 * 
 * This context is maintained for backward compatibility with older pages
 * that use useAuth(). Internally, it delegates to SessionContext to avoid
 * duplicate API calls and maintain a single source of truth.
 * 
 * New code should use SessionContext directly via useSession().
 */

import React, {
  createContext,
  useContext,
  useCallback,
} from "react";
import { useSession } from "./SessionContext";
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
  // Delegate to SessionContext to avoid duplicate requests
  const { user, isLoading, logout: sessionLogout } = useSession();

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
      
      // Reload page to let SessionContext pick up the new session
      window.location.reload();
    },
    [],
  );

  const logout = useCallback(async () => {
    await sessionLogout();
  }, [sessionLogout]);

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        accessToken: null, // Not used anymore, SessionContext uses cookies
        isLoading, 
        requestOtp, 
        verifyOtp, 
        logout 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
