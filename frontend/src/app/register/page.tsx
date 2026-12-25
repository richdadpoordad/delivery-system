"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function RegisterRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/login?mode=register"); }, [router]);
  return <div className="min-h-screen flex items-center justify-center bg-white text-slate-600">Redirecting...</div>;
}
