"use client";

export const dynamic = "force-dynamic";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function CompleteProfileRoleRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const roleParam = String(params?.role || "").toLowerCase();

  useEffect(() => {
    if (roleParam === "vendor") {
      router.replace("/complete-profile/vendor");
      return;
    }
    if (roleParam === "driver" || roleParam === "courier" || roleParam === "delivery_worker") {
      router.replace("/complete-profile/driver");
      return;
    }
    if (roleParam === "customer" || roleParam === "buyer") {
      router.replace("/complete-profile/customer");
      return;
    }
    router.replace("/select-role");
  }, [roleParam, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-600">
      Redirecting to your profile form...
    </div>
  );
}
