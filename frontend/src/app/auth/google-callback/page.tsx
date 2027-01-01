"use client";

export const dynamic = 'force-dynamic';
import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

function GoogleCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const error = searchParams.get("error");

  useEffect(() => {
    /* If there's no error, user was already redirected by the route handler */
    if (!error) {
      router.push("/select-role");
    }
  }, [error, router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#6675A5] px-4">
        <div className="text-center space-y-6 max-w-sm">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-4xl mx-auto">
            
          </div>
          <h1 className="font-display font-bold text-2xl text-gray-900">
            Authentication Failed
          </h1>
          <p className="text-gray-500 text-sm">{error}</p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#6675A5] text-white font-bold text-sm hover:opacity-80 transition-opacity"
            >
              Try Login Again
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-xl border border-gray-300 text-gray-900 font-bold text-sm hover:opacity-80 transition-opacity"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#6675A5]">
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
        <p className="text-gray-600 font-medium">
          Completing authentication...
        </p>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#6675A5]">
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
      <GoogleCallbackContent />
    </Suspense>
  );
}
