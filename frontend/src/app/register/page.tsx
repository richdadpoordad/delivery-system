"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function RegisterRedirect() {
  const router = useRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("mode", "register");
    router.replace(`/login?${params.toString()}`);
  }, [router]);
  return <div className="min-h-screen flex items-center justify-center bg-[#6675A5] text-slate-600">Redirecting...</div>;
}
