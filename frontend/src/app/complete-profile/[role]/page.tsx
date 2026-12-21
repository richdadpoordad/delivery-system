"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";

interface ProfileData {
  // Common
  [key: string]: any;
}

function CompleteProfileContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const role = (params.role as string)?.toUpperCase() || "";
  const [email, setEmail] = useState("");

  React.useEffect(() => {
    const qEmail = searchParams.get("email");
    if (qEmail) {
      setEmail(qEmail);
      localStorage.setItem("selected_email", qEmail);
    } else {
      const storedEmail = localStorage.getItem("selected_email");
      if (storedEmail) {
        setEmail(storedEmail);
      } else {
        try {
          const userObj = JSON.parse(localStorage.getItem("user") || "{}");
          if (userObj.email) {
            setEmail(userObj.email);
            localStorage.setItem("selected_email", userObj.email);
          }
        } catch {}
      }
    }
  }, [searchParams]);

  // Vendors have a dedicated mandatory identity form; this generic page must
  // never collect vendor details.
  React.useEffect(() => {
    if (role === "VENDOR") {
      router.replace("/complete-profile/vendor");
    }
  }, [role, router]);

  const [profile, setProfile] = useState<ProfileData>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Role-specific fields
  const getFields = () => {
    switch (role) {
      case "CUSTOMER":
        return [
          {
            name: "deliveryAddress",
            label: "Delivery Address",
            type: "text",
            placeholder: "Enter your address",
            required: true,
          },
          {
            name: "phone",
            label: "Phone Number",
            type: "tel",
            placeholder: "0911 xxx xxxx",
            required: true,
          },
        ];
      case "DRIVER":
        return [
          {
            name: "vehicleType",
            label: "Vehicle Type",
            type: "select",
            options: ["Motorcycle", "Car", "Van", "Bicycle"],
            required: true,
          },
          {
            name: "licenseNumber",
            label: "License Number",
            type: "text",
            placeholder: "Your license number",
            required: true,
          },
          {
            name: "vehicleMake",
            label: "Vehicle Make",
            type: "text",
            placeholder: "e.g., Toyota",
            required: false,
          },
          {
            name: "vehicleModel",
            label: "Vehicle Model",
            type: "text",
            placeholder: "e.g., Prius",
            required: false,
          },
        ];
      case "VENDOR":
        return [
          {
            name: "storeName",
            label: "Store Name",
            type: "text",
            placeholder: "Your restaurant/store name",
            required: true,
          },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: ["Restaurant", "Grocery", "Pharmacy", "Bakery", "Other"],
            required: true,
          },
          {
            name: "address",
            label: "Store Address",
            type: "text",
            placeholder: "Business address",
            required: true,
          },
          {
            name: "phone",
            label: "Business Phone",
            type: "tel",
            placeholder: "0911 xxx xxxx",
            required: true,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            placeholder: "Tell customers about your business",
            required: false,
          },
        ];
      case "COURIER":
        return [
          {
            name: "companyName",
            label: "Company/Name",
            type: "text",
            placeholder: "Your company or full name",
            required: true,
          },
          {
            name: "vehicleType",
            label: "Vehicle Type",
            type: "select",
            options: ["Motorcycle", "Car", "Van", "Bicycle"],
            required: true,
          },
          {
            name: "serviceArea",
            label: "Service Area",
            type: "text",
            placeholder: "Areas you cover",
            required: true,
          },
          {
            name: "phone",
            label: "Contact Phone",
            type: "tel",
            placeholder: "0911 xxx xxxx",
            required: true,
          },
        ];
      default:
        return [];
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const resolvedEmail =
      email ||
      searchParams.get("email") ||
      (typeof window !== "undefined"
        ? localStorage.getItem("selected_email") ||
          (() => {
            try {
              return (
                JSON.parse(localStorage.getItem("user") || "{}")?.email || ""
              );
            } catch {
              return "";
            }
          })()
        : "");

    if (!resolvedEmail) {
      return setError(
        "Account email is required. Please go back or login again.",
      );
    }

    const fields = getFields();
    for (const field of fields) {
      if (field.required && !profile[field.name]) {
        return setError(`${field.label} is required`);
      }
    }

    setLoading(true);

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token")
          : null;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/auth/complete-profile", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          email: resolvedEmail.trim().toLowerCase(),
          role,
          profileData: profile,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to complete profile");
      }

      const user = data.user || data.data?.user;
      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("auth_token", accessToken);
      }
      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
      }
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        if (user.role) {
          localStorage.setItem("user_role", user.role.toLowerCase());
        }
      } else {
        localStorage.setItem("user_role", role.toLowerCase());
      }

      setSuccess(true);

      const dashboardMap: Record<string, string> = {
        CUSTOMER: "/dashboard/customer",
        DRIVER: "/dashboard/driver",
        VENDOR: "/dashboard/vendor",
        COURIER: "/dashboard/courier",
      };

      const targetPath =
        data.redirectTo ||
        data.data?.redirectTo ||
        dashboardMap[role] ||
        "/dashboard/customer";

      setTimeout(() => {
        window.location.href = targetPath;
      }, 500);
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const fields = getFields();
  const roleIcons: Record<string, string> = {
    CUSTOMER: "🛒",
    DRIVER: "🚗",
    VENDOR: "🏪",
    COURIER: "📦",
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden transition-colors duration-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 group flex-shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-lg text-white dark:text-slate-950 shadow-lg group-hover:scale-105 transition-transform">
              🍇
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Berry{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                Delivery
              </span>
            </span>
          </Link>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 w-full px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl mx-auto">
          {/* ── Success Message ── */}
          {success && (
            <div className="mb-8 flex items-center gap-3 p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
              <svg
                className="w-6 h-6 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="font-bold">
                Profile saved! Redirecting to your dashboard...
              </span>
            </div>
          )}

          {/* ── Form Card ── */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-900/20 p-8 sm:p-12 border border-slate-100 dark:border-slate-700">
            {/* ── Header ── */}
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Step 3 · Complete Profile
                </span>
              </div>
              <div className="text-5xl mb-4">{roleIcons[role]}</div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                Complete Your {role.charAt(0) + role.slice(1).toLowerCase()}{" "}
                Profile
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-400">
                Fill in your details to get started
              </p>
            </div>

            {/* ── Error Message ── */}
            {error && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 font-medium shadow-lg shadow-red-200/50 dark:shadow-red-950/50">
                <svg
                  className="w-6 h-6 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="flex-1">
                  <p className="font-bold mb-1">Profile Error</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <label
                    htmlFor={field.name}
                    className="block text-sm font-bold text-slate-700 dark:text-slate-300"
                  >
                    {field.label}{" "}
                    {field.required && <span className="text-red-500">*</span>}
                  </label>

                  {field.type === "select" ? (
                    <select
                      id={field.name}
                      name={field.name}
                      value={profile[field.name] || ""}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent transition-all"
                    >
                      <option value="">
                        Select {field.label.toLowerCase()}
                      </option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      id={field.name}
                      name={field.name}
                      placeholder={field.placeholder}
                      value={profile[field.name] || ""}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent transition-all"
                    />
                  ) : (
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={profile[field.name] || ""}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent transition-all"
                    />
                  )}
                </div>
              ))}

              {/* ── Submit Button ── */}
              <button
                type="submit"
                disabled={loading || success}
                className="w-full py-4 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white font-bold text-base shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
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
                    Saving Profile…
                  </span>
                ) : success ? (
                  <>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Redirecting…
                  </>
                ) : (
                  <>
                    <span>Continue to Dashboard</span>
                    <span className="text-xl leading-none">→</span>
                  </>
                )}
              </button>
            </form>

            {/* ── Skip Link ── */}
            <div className="mt-6 text-center space-y-6">
              <button
                type="button"
                onClick={() => {
                  const dashboardMap: Record<string, string> = {
                    CUSTOMER: "/dashboard/customer",
                    DRIVER: "/dashboard/driver",
                    VENDOR: "/dashboard/vendor",
                    COURIER: "/dashboard/courier",
                  };
                  window.location.href =
                    dashboardMap[role] || "/dashboard/customer";
                }}
                className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline"
              >
                Skip and go to dashboard →
              </button>

              {/* Progress Indicator */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Your Journey
                    </span>
                    <span className="text-slate-500 dark:text-slate-500">
                      Step 4/4
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-full rounded-full transition-all duration-300"></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>✓ Registration</span>
                    <span>✓ Email Verify</span>
                    <span>✓ Select Role</span>
                    <span>Dashboard</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CompleteProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950" />
      }
    >
      <CompleteProfileContent />
    </Suspense>
  );
}
