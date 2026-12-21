"use client";
import { apiFetch } from '@/lib/api-fetch';


import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface LogoutButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function LogoutButton({ className, children }: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      // Call backend logout endpoint
      await apiFetch("/api/auth/logout", {
        method: "POST",
        credentials: 'include',
      });
    } catch (err) {
      console.error("Logout API failed:", err);
    } finally {
      // Always clear client data, even if backend fails
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("auth_user");
      sessionStorage.clear();
      
      // Redirect to login
      window.location.href = '/login';
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className={
        className ||
        "inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-900/50 font-semibold text-xs sm:text-sm border border-rose-200 transition-all cursor-pointer disabled:opacity-50"
      }
    >
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
        />
      </svg>
      <span>{loading ? "Logging out…" : (children || "Sign Out")}</span>
    </button>
  );
}
