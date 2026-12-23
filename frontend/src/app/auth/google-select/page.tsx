"use client";

export const dynamic = 'force-dynamic';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL ?? '';

function GoogleIcon() {
  return (
    <svg
      className="w-5 h-5 flex-shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GoogleSelectContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const type = searchParams.get("type") || "login"; // 'login' or 'register'
  const [loading, setLoading] = useState(false);
  const [googleAccounts, setGoogleAccounts] = useState<
    Array<{ email: string; name?: string }>
  >([]);

  useEffect(() => {
    /* Try to get stored Google accounts from previous attempts */
    const stored = localStorage.getItem("google_accounts");
    if (stored) {
      try {
        setGoogleAccounts(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored accounts:", e);
      }
    }
  }, []);

  function handleContinueGoogle() {
    setLoading(true);
    window.location.href = `${API}/api/auth/google?type=${type}&redirect_uri=${encodeURIComponent(
      `${window.location.origin}/api/auth/google-callback`,
    )}`;
  }

  function handleContinueEmail() {
    router.push(type === "register" ? "/register" : "/login");
  }

  const pageTitle = type === "register" ? "Create Account" : "Welcome Back";
  const pageSubtitle =
    type === "register"
      ? "Get started with Berry Delivery today."
      : "Sign in to your Berry Delivery account";
  const emailButtonText =
    type === "register" ? "Create Account with Email" : "Sign In with Email";
  const googleButtonText =
    type === "register" ? "Sign up with Google" : "Login with Google";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* â”€â”€ Header â”€â”€ */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-white text-base group-hover:opacity-80 transition-opacity">
              ðŸ‡
            </div>
            <span className="font-display font-bold text-base text-gray-900 tracking-tight">
              Berry <span className="text-gray-400">Delivery</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            {type === "register" ? (
              <>
                <span className="text-sm text-gray-500 select-none hidden sm:inline">
                  Already a member?
                </span>
                <Link
                  href="/login"
                  className="h-8 px-4 rounded-lg bg-white text-white text-sm font-semibold hover:opacity-80 active:scale-95 transition-all inline-flex items-center"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                <span className="hidden sm:inline text-sm text-gray-500">
                  New here?
                </span>
                <Link
                  href="/register"
                  className="h-8 px-4 rounded-lg bg-white text-white text-sm font-semibold hover:opacity-80 active:scale-95 transition-all inline-flex items-center"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* â”€â”€ Main â”€â”€ */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-[420px] bg-whitewhite] rounded-[2rem] shadow-2xl shadow-slate-900/50 p-8 border border-white/70">
          {/* Heading */}
          <div className="mb-8">
            <h1 className="font-display font-bold text-2xl text-gray-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-sm text-gray-500 mt-2">{pageSubtitle}</p>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleContinueGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 h-11 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold hover:bg-gray-50:bg-white/10 active:scale-[.98] transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <svg
                className="animate-spin h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <GoogleIcon />
            )}
            <span>{googleButtonText}</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs font-medium text-gray-400 whitespace-nowrap px-1">
              or
            </span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Continue with Email */}
          <button
            type="button"
            onClick={handleContinueEmail}
            className="w-full h-11 rounded-xl bg-white text-white font-bold text-sm hover:opacity-85 active:scale-[.98] transition-all flex items-center justify-center gap-2"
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
                strokeWidth={1.8}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <span>{emailButtonText} â†’</span>
          </button>

          {/* Info text */}
          <p className="mt-6 text-center text-xs text-gray-500">
            {type === "register"
              ? "ðŸ”’ Your data is secure and encrypted. We never share your information."
              : "ðŸ”’ Secure login with SSL encryption. Your account is protected."}
          </p>

          {type === "register" && (
            <p className="mt-4 text-center text-xs text-gray-500">
              Prefer email?{" "}
              <Link
                href="/register"
                className="text-gray-900 font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
              >
                Register with email instead
              </Link>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default function GoogleSelectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl mx-auto">
              <svg
                className="animate-spin h-8 w-8 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            </div>
            <p className="text-gray-600 font-medium">Loading...</p>
          </div>
        </div>
      }
    >
      <GoogleSelectContent />
    </Suspense>
  );
}
