"use client";

export const dynamic = 'force-dynamic';
import React, { useState, useRef } from "react";
import Link from "next/link";

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   STEP TYPES
   1. email   â†’ enter email address
   2. otp     â†’ enter 6-digit code sent to email
   3. reset   â†’ enter new password + confirm
   4. done    â†’ success screen
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
type Step = "email" | "otp" | "reset" | "done";

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   PASSWORD STRENGTH
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function getStrength(pwd: string) {
  const checks = [
    { label: "At least 8 characters", passed: pwd.length >= 8 },
    { label: "Uppercase letter", passed: /[A-Z]/.test(pwd) },
    { label: "Lowercase letter", passed: /[a-z]/.test(pwd) },
    { label: "Number (0â€“9)", passed: /\d/.test(pwd) },
    { label: "Special character (!@#$â€¦)", passed: /[^A-Za-z0-9]/.test(pwd) },
  ];
  const score = checks.filter((c) => c.passed).length;
  const meta = [
    { label: "", color: "bg-gray-200", text: "text-gray-400" },
    { label: "Very weak", color: "bg-red-500", text: "text-red-500" },
    { label: "Weak", color: "bg-orange-400", text: "text-orange-400" },
    { label: "Fair", color: "bg-yellow-400", text: "text-yellow-500" },
    { label: "Strong", color: "bg-[#064E75]", text: "text-[#064E75]" },
    { label: "Very strong", color: "bg-[#0A5F99]", text: "text-[#0A5F99]" },
  ];
  return { score, checks, ...meta[score] };
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   ICONS
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function EyeIcon({ open }: { open: boolean }) {
  return open ? (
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
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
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
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   STEP INDICATOR
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const STEPS = ["Email", "Verify", "Reset"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((label, i) => (
        <React.Fragment key={label}>
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                i < current
                  ? "bg-[#0A5F99] text-white"
                  : i === current
                    ? "bg-[#0A5F99] text-white ring-4 ring-emerald-500/20 scale-110"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {i < current ? (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-xs font-medium ${i === current ? "text-slate-900" : "text-slate-400"}`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`h-px w-10 mb-5 transition-all duration-300 ${i < current ? "bg-[#0A5F99]" : "bg-slate-200"}`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   PAGE
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function safeParseJson(res: Response) {
  const raw = await res.text();
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(
      res.status >= 500
        ? "Server is waking up or temporarily unavailable. Please try again in a few seconds."
        : "Unexpected server response. Please try again."
    );
  }
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);

  const otpRef0 = useRef<HTMLInputElement>(null);
  const otpRef1 = useRef<HTMLInputElement>(null);
  const otpRef2 = useRef<HTMLInputElement>(null);
  const otpRef3 = useRef<HTMLInputElement>(null);
  const otpRef4 = useRef<HTMLInputElement>(null);
  const otpRef5 = useRef<HTMLInputElement>(null);
  const otpRefs = [otpRef0, otpRef1, otpRef2, otpRef3, otpRef4, otpRef5];
  const strength = getStrength(newPwd);

  const stepIndex: Record<Step, number> = {
    email: 0,
    otp: 1,
    reset: 2,
    done: 3,
  };

  /* â”€â”€ OTP input helpers â”€â”€ */
  function handleOtpChange(i: number, val: string) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) otpRefs[i + 1].current?.focus();
    if (!val && i > 0) otpRefs[i - 1].current?.focus();
  }
  function handleOtpKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[i] && i > 0)
      otpRefs[i - 1].current?.focus();
  }
  function handleOtpPaste(e: React.ClipboardEvent) {
    const digits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!digits.length) return;
    const next = digits.split("").concat(Array(6).fill("")).slice(0, 6);
    setOtp(next);
    otpRefs[Math.min(digits.length, 5)].current?.focus();
    e.preventDefault();
  }

  /* â”€â”€ Step 1: send reset code to email â”€â”€ */
  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError("Please enter a valid email address.");
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          data.message || "Could not send reset code. Please try again.",
        );
      }
      setStep("otp");
    } catch (err: any) {
      setError(err.message || "Could not send reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* â”€â”€ Resend code â”€â”€ */
  async function resendCode() {
    setError("");
    setResent(false);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(data.message || "Failed to resend code.");
      }
      setResent(true);
      setTimeout(() => setResent(false), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to resend code.");
    } finally {
      setLoading(false);
    }
  }

  /* â”€â”€ Step 2: verify OTP â”€â”€ */
  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const code = otp.join("");
    if (code.length < 6) return setError("Please enter all 6 digits.");
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-reset-otp', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: code }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          data.message || "Invalid or expired code. Please try again.",
        );
      }
      if (!data.resetToken) {
        throw new Error(
          "Verification succeeded but reset token was not received.",
        );
      }
      setResetToken(data.resetToken);
      setStep("reset");
    } catch (err: any) {
      setError(err.message || "Invalid or expired code. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      otpRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  }

  /* â”€â”€ Step 3: set new password â”€â”€ */
  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (strength.score < 3)
      return setError("Please choose a stronger password.");
    if (newPwd !== confirmPwd) return setError("Passwords do not match.");
    if (!resetToken)
      return setError(
        "Password reset session expired. Please request a new code.",
      );
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          resetToken,
          newPassword: newPwd,
        }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          data.message || "Could not reset password. Please try again.",
        );
      }
      setStep("done");
    } catch (err: any) {
      setError(err.message || "Could not reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     RENDER
  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#eff6ff] via-white to-[#f8f9fb] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* â”€â”€ Header â”€â”€ */}
      <header className="sticky top-0 z-50 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/"className="flex items-center gap-3 group">
            <img loading="eager"decoding="async"src="/images/logo.png"alt="Berry Delivery logo"className="h-10 w-auto rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.02]" />
            <span className="font-sans font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Berry <span className="text-[#0A5F99]">Delivery</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="h-10 px-5 rounded-xl bg-[#0A5F99] hover:bg-[#064E75] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all inline-flex items-center"
          >
            Back to Login
          </Link>
        </div>
      </header>

      {/* â”€â”€ Main â”€â”€ */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* â”€â”€ DONE â”€â”€ */}
          {step === "done" && (
            <div className="text-center space-y-6 animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-[#f8eff3] flex items-center justify-center text-4xl mx-auto">
                
              </div>
              <div>
                <h1 className="font-sans font-bold text-2xl text-slate-900 mb-2">
                  Password reset!
                </h1>
                <p className="text-slate-500 text-sm">
                  Your password has been updated successfully. You can now log
                  in with your new password.
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-[#0A5F99] hover:bg-[#064E75] text-white font-bold text-base shadow-lg shadow-[#0A5F99]/30 hover:shadow-[#0A5F99]/40 transition-all"
              >
                Go to Login â†’
              </Link>
            </div>
          )}

          {step !== "done" && (
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-900/20 p-8 sm:p-10 space-y-7 border border-slate-100">
              {/* Step indicator */}
              <StepIndicator current={stepIndex[step]} />

              {/* â”€â”€ STEP 1: EMAIL â”€â”€ */}
              {step === "email" && (
                <form onSubmit={submitEmail} className="space-y-6"noValidate>
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mx-auto">
                      
                    </div>
                    <h1 className="font-display font-bold text-2xl text-gray-900">
                      Forgot your password?
                    </h1>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto">
                      Enter your email address and we&apos;ll send you a 6-digit
                      verification code.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reset-email"
                      className="block text-sm font-semibold text-gray-700"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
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
                      </span>
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        placeholder="selam@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoFocus
                        className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0A5F99]:ring-emerald-400 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {error && <ErrorBox message={error} />}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#0A5F99] hover:bg-[#064E75] text-white font-bold text-base shadow-lg shadow-[#0A5F99]/30 hover:shadow-[#0A5F99]/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <Spinner />
                    ) : (
                      <>
                        <span>Send Reset Code</span>
                        <span>â†’</span>
                      </>
                    )}
                  </button>

                  <p className="text-center text-sm text-gray-500">
                    Remember your password?{""}
                    <Link
                      href="/login"
                      className="text-gray-900 font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
                    >
                      Log in
                    </Link>
                  </p>
                </form>
              )}

              {/* â”€â”€ STEP 2: OTP â”€â”€ */}
              {step === "otp" && (
                <form onSubmit={submitOtp} className="space-y-6"noValidate>
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mx-auto">
                      
                    </div>
                    <h1 className="font-display font-bold text-2xl text-gray-900">
                      Check your email
                    </h1>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto">
                      If this email is registered, we sent a code.
                    </p>
                    <p className="text-xs text-gray-400">
                      Check{""}
                      <span className="font-semibold text-gray-700">{email}</span> for a 6-digit
                      code. It expires in 10 minutes.
                    </p>
                  </div>

                  {/* OTP boxes */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 text-center">
                      Verification code
                    </label>
                    <div
                      className="flex justify-center gap-2 sm:gap-3"
                      onPaste={handleOtpPaste}
                    >
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={otpRefs[i]}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          autoFocus={i === 0}
                          className={`w-11 h-13 text-center text-xl font-bold rounded-xl border-2 transition-all duration-150 focus:outline-none ${
                            digit
                              ? "border-[#0A5F99] bg-[#0A5F99]/10 text-slate-900"
                              : "border-slate-200 bg-slate-50 text-slate-900 focus:border-[#0A5F99]:border-emerald-400"
                          }`}
                          style={{ height: "52px" }}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 text-center">
                      Tip: you can paste all 6 digits at once
                    </p>
                  </div>

                  {error && <ErrorBox message={error} />}

                  {resent && (
                    <div className="flex items-center gap-2 bg-[#eff6ff] border border-rose-200 text-[#0A5F99] px-4 py-3 rounded-xl text-sm">
                       New code sent to {email}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otp.join("").length < 6}
                    className="w-full h-12 rounded-xl bg-[#0A5F99] hover:bg-[#064E75] text-white font-bold text-base shadow-lg shadow-[#0A5F99]/30 hover:shadow-[#0A5F99]/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <Spinner />
                    ) : (
                      <>
                        <span>Verify Code</span>
                        <span>â†’</span>
                      </>
                    )}
                  </button>

                  <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
                    <span>
                      Didn&apos;t receive the code?{""}
                      <button
                        type="button"
                        onClick={resendCode}
                        disabled={loading}
                        className="text-gray-900 font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity disabled:opacity-40"
                      >
                        Resend
                      </button>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setOtp(["", "", "", "", "", ""]);
                        setError("");
                      }}
                      className="text-gray-400 hover:text-gray-700:text-gray-300 text-xs transition-colors"
                    >
                      â† Change email address
                    </button>
                  </div>
                </form>
              )}

              {/* â”€â”€ STEP 3: NEW PASSWORD â”€â”€ */}
              {step === "reset" && (
                <form onSubmit={submitReset} className="space-y-5"noValidate>
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mx-auto">
                      
                    </div>
                    <h1 className="font-display font-bold text-2xl text-gray-900">
                      Create new password
                    </h1>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto">
                      Choose a strong password you haven&apos;t used before.
                    </p>
                  </div>

                  {/* New password */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      New Password
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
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
                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                          />
                        </svg>
                      </span>
                      <input
                        type={showNew ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Create a strong password"
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        autoFocus
                        className="w-full pl-10 pr-11 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0A5F99]:ring-emerald-400 focus:border-transparent transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700:text-gray-200 transition-colors"
                        aria-label={showNew ? "Hide" : "Show"}
                      >
                        <EyeIcon open={showNew} />
                      </button>
                    </div>

                    {/* Strength meter */}
                    {newPwd.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div
                              key={i}
                              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < strength.score ? strength.color : "bg-gray-200"}`}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between">
                          <span
                            className={`text-xs font-semibold ${strength.text}`}
                          >
                            {strength.label}
                          </span>
                          <span className="text-xs text-gray-400">
                            {strength.score}/5
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm password */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-gray-700">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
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
                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                          />
                        </svg>
                      </span>
                      <input
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400:text-slate-600 focus:outline-none focus:ring-2 transition-all ${
                          confirmPwd && confirmPwd !== newPwd
                            ? "border-red-300 focus:ring-red-200:ring-red-900"
                            : confirmPwd && confirmPwd === newPwd
                              ? "border-emerald-400 focus:ring-emerald-100:ring-emerald-900"
                              : "border-slate-200 focus:ring-[#0A5F99]:ring-emerald-400 focus:border-transparent"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700:text-gray-200 transition-colors"
                        aria-label={showConfirm ? "Hide" : "Show"}
                      >
                        <EyeIcon open={showConfirm} />
                      </button>
                      {/* Match indicator */}
                      {confirmPwd && (
                        <span className="absolute right-10 top-1/2 -translate-y-1/2">
                          {confirmPwd === newPwd ? (
                            <span className="text-[#064E75] text-sm"></span>
                          ) : (
                            <span className="text-red-400 text-sm"></span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {error && <ErrorBox message={error} />}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#0A5F99] hover:bg-[#064E75] text-white font-bold text-base shadow-lg shadow-[#0A5F99]/30 hover:shadow-[#0A5F99]/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <Spinner />
                    ) : (
                      <>
                        <span>Reset Password</span>
                        <span>â†’</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* â”€â”€â”€ Shared micro-components â”€â”€â”€ */
function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4"fill="none"viewBox="0 0 24 24">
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
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm">
      <svg
        className="w-4 h-4 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      {message}
    </div>
  );
}
