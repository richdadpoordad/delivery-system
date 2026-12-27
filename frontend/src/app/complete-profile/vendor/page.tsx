"use client";

export const dynamic = 'force-dynamic';

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Vendor personal information â€” the mandatory identity record for vendors.

   Structure: a permanent dossier rail on the left doubles as navigation and
   progress. One section is open at a time. The rail, not a stepper, is the
   progress indicator.

   Nothing here is business, payment or dashboard content: it only collects and
   displays the identity record.
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

type SectionId = "identity" | "contact" | "address" | "fayda" | "emergency";

interface SectionDef {
  id: SectionId;
  title: string;
  fields: string[];
}

const SECTIONS: SectionDef[] = [
  {
    id: "identity",
    title: "Identity",
    fields: ["firstName", "fatherName", "grandfatherName", "profilePhotoUrl", "dateOfBirth"],
  },
  { id: "contact", title: "Contact", fields: ["phone", "email"] },
  { id: "address", title: "Address", fields: ["region", "city", "subCity", "woreda", "houseNumber"] },
  { id: "fayda", title: "Fayda ID", fields: ["nationalId", "nationalIdFront", "nationalIdBack"] },
  {
    id: "emergency",
    title: "Emergency contact",
    fields: ["emergencyContactName", "emergencyContactPhone", "emergencyContactRelationship"],
  },
];

/** Optional fields: validated, but excluded from the rail's progress counts. */
const OPTIONAL_FIELDS = ["alternativePhone", "gender"];

const GENDERS = [
  { value: "", label: "Prefer not to say" },
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
  { value: "OTHER", label: "Other" },
];

const RELATIONSHIPS = [
  { value: "", label: "Select relationship" },
  { value: "PARENT", label: "Parent" },
  { value: "SPOUSE", label: "Spouse" },
  { value: "SIBLING", label: "Sibling" },
  { value: "CHILD", label: "Child" },
  { value: "RELATIVE", label: "Other relative" },
  { value: "FRIEND", label: "Friend" },
  { value: "OTHER", label: "Other" },
];

interface FormState {
  firstName: string;
  fatherName: string;
  grandfatherName: string;
  profilePhotoUrl: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  alternativePhone: string;
  email: string;
  region: string;
  city: string;
  subCity: string;
  woreda: string;
  houseNumber: string;
  nationalId: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
}

const EMPTY_FORM: FormState = {
  firstName: "",
  fatherName: "",
  grandfatherName: "",
  profilePhotoUrl: "",
  gender: "",
  dateOfBirth: "",
  phone: "",
  alternativePhone: "",
  email: "",
  region: "",
  city: "",
  subCity: "",
  woreda: "",
  houseNumber: "",
  nationalId: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  emergencyContactRelationship: "",
};

/* â”€â”€ Validation mirrors the backend contract â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'â€™.\- ]*$/u;
const ID_RE = /^\d{12}$/;

function normalizeEthiopianPhone(raw: string): { valid: boolean; normalized: string } {
  if (!raw || !raw.trim()) return { valid: false, normalized: "" };
  let cleaned = raw.replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+251")) cleaned = cleaned.slice(4);
  else if (cleaned.startsWith("251")) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith("+")) cleaned = cleaned.slice(1);
  if (cleaned.startsWith("0")) cleaned = cleaned.slice(1);
  const ok = /^[79]\d{8}$/.test(cleaned) || /^1[1-5]\d{7}$/.test(cleaned);
  return { valid: ok, normalized: ok ? `+251${cleaned}` : "" };
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return date;
}

function ageFrom(date: Date): number {
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - date.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < date.getUTCDate())) age -= 1;
  return age;
}

function nameError(value: string, label: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters`;
  if (trimmed.length > 60) return `${label} is too long`;
  if (!NAME_RE.test(trimmed)) return `${label} can only contain letters, spaces, hyphens and apostrophes`;
  return null;
}

interface ClientContext {
  phoneVerified: boolean;
  emailVerified: boolean;
  hasIdFront: boolean;
  hasIdBack: boolean;
}

function validateField(field: string, form: FormState, ctx: ClientContext): string | null {
  switch (field) {
    case "firstName":
      return nameError(form.firstName, "First name");
    case "fatherName":
      return nameError(form.fatherName, "Father's name");
    case "grandfatherName":
      return nameError(form.grandfatherName, "Grandfather's name");
    case "profilePhotoUrl":
      return form.profilePhotoUrl ? null : "Add a profile photo";
    case "dateOfBirth": {
      if (!form.dateOfBirth) return "Date of birth is required";
      const dob = parseDateOnly(form.dateOfBirth);
      if (!dob) return "Enter a real date";
      const age = ageFrom(dob);
      if (age < 18) return "You must be 18 or older to register as a vendor";
      if (age > 120) return "Enter a valid date of birth";
      return null;
    }
    case "phone": {
      if (!form.phone.trim()) return "Phone number is required";
      if (!normalizeEthiopianPhone(form.phone).valid) {
        return "Enter a valid Ethiopian number, for example 0911223344";
      }
      return null;
    }
    case "alternativePhone": {
      if (!form.alternativePhone.trim()) return null;
      const alt = normalizeEthiopianPhone(form.alternativePhone);
      if (!alt.valid) return "Enter a valid Ethiopian number";
      if (alt.normalized === normalizeEthiopianPhone(form.phone).normalized) {
        return "Must differ from the primary number";
      }
      return null;
    }
    case "email": {
      if (!form.email.trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Enter a valid email address";
      if (!ctx.emailVerified) return "Verify this address to continue";
      return null;
    }
    case "region":
    case "city":
    case "subCity":
    case "woreda":
    case "houseNumber": {
      const labels: Record<string, string> = {
        region: "Region",
        city: "City",
        subCity: "Sub-city",
        woreda: "Woreda",
        houseNumber: "House number",
      };
      const value = (form[field as keyof FormState] as string).trim();
      if (!value) return `${labels[field]} is required`;
      if (value.length > 80) return `${labels[field]} is too long`;
      return null;
    }
    case "nationalId": {
      const digits = form.nationalId.replace(/\s/g, "");
      if (!digits) return "National ID number is required";
      if (!ID_RE.test(digits)) return "Fayda ID must be exactly 12 digits";
      return null;
    }
    case "nationalIdFront":
      return ctx.hasIdFront ? null : "Add the front of your ID";
    case "nationalIdBack":
      return ctx.hasIdBack ? null : "Add the back of your ID";
    case "emergencyContactName":
      return nameError(form.emergencyContactName, "Emergency contact name");
    case "emergencyContactPhone": {
      if (!form.emergencyContactPhone.trim()) return "Emergency contact phone is required";
      const phone = normalizeEthiopianPhone(form.emergencyContactPhone);
      if (!phone.valid) return "Enter a valid Ethiopian number";
      if (phone.normalized === normalizeEthiopianPhone(form.phone).normalized) {
        return "Needs a different number from yours";
      }
      return null;
    }
    case "emergencyContactRelationship":
      return form.emergencyContactRelationship ? null : "Choose the relationship";
    default:
      return null;
  }
}

function validateAll(form: FormState, ctx: ClientContext): Record<string, string> {
  const errors: Record<string, string> = {};
  const fields = [...SECTIONS.flatMap((section) => section.fields), ...OPTIONAL_FIELDS];
  for (const field of fields) {
    const error = validateField(field, form, ctx);
    if (error) errors[field] = error;
  }
  return errors;
}

/* â”€â”€ Presentational helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function EyebrowFreeHeading({ title, note }: { title: string; note: string }) {
  return (
    <div>
      <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{note}</p>
    </div>
  );
}

function VerifiedChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
      <svg className="h-3 w-3"viewBox="0 0 20 20"fill="currentColor"aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
          clipRule="evenodd"
        />
      </svg>
      {children}
    </span>
  );
}

/** Woven tibeb band: the only divider between field groups; fills when the group is done. */
function TibebDivider({ complete }: { complete: boolean }) {
  return (
    <div className="my-6"aria-hidden="true">
      <svg viewBox="0 0 400 8"preserveAspectRatio="none"className="h-2 w-full">
        <line x1="0"y1="4"x2="400"y2="4"stroke="#e2e8f0"strokeWidth="1" />
        <polyline
          points="0,4 10,1 20,7 30,1 40,7 50,1 60,7 70,1 80,7 90,1 100,7 110,1 120,7 130,1 140,7 150,1 160,7 170,1 180,7 190,1 200,7 210,1 220,7 230,1 240,7 250,1 260,7 270,1 280,7 290,1 300,7 310,1 320,7 330,1 340,7 350,1 360,7 370,1 380,7 390,1 400,4"
          fill="none"
          stroke={complete ? "#0A5F99" : "#94a3b8"}
          strokeWidth={complete ? 1.8 : 1.1}
          opacity={complete ? 1 : 0.55}
        />
      </svg>
    </div>
  );
}

function FieldShell({
  id,
  label,
  optional,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-xs font-bold text-slate-700">
          {label}
          {optional ? <span className="ml-1 font-medium text-slate-400">optional</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-[11px] font-semibold text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = (hasError?: boolean) =>
  cn(
    "h-10 w-full rounded-[10px] border bg-slate-50/70 px-3 text-sm text-slate-900",
    "placeholder:text-slate-400 transition-colors",
    "focus:outline-none focus:ring-2 focus:ring-[#0A5F99]/30 focus:border-[#0A5F99]",
    hasError ? "border-red-300 bg-red-50/40" : "border-slate-200",
  );

/* â”€â”€ OTP strip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function OtpStrip({
  label,
  disabled,
  sending,
  verifying,
  error,
  secondsLeft,
  onVerify,
  onResend,
  onCancel,
}: {
  label: string;
  disabled: boolean;
  sending: boolean;
  verifying: boolean;
  error: string;
  secondsLeft: number;
  onVerify: (code: string) => void;
  onResend: () => void;
  onCancel: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const setDigit = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean.slice(-1);
      return next;
    });
    if (clean && index < 5) refs.current[index + 1]?.focus();
  };

  const code = digits.join("");

  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_16px_48px_rgba(122,28,68,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-600">
          Enter the 6-digit code sent to <span className="text-slate-900">{label}</span>
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="text-[11px] font-semibold text-slate-400 underline underline-offset-2 hover:text-slate-700"
        >
          Change
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2"role="group"aria-label="Verification code">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            value={digit}
            onChange={(e) => setDigit(index, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[index] && index > 0) {
                refs.current[index - 1]?.focus();
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
              if (pasted.length) {
                e.preventDefault();
                setDigits(pasted.split("").concat(Array(6).fill("")).slice(0, 6));
                refs.current[Math.min(pasted.length, 5)]?.focus();
              }
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={`Digit ${index + 1} of 6`}
            className="h-11 w-10 rounded-xl border border-slate-200 bg-slate-50/70 text-center text-base font-bold tabular-nums text-slate-900 focus:border-[#0A5F99] focus:outline-none focus:ring-2 focus:ring-[#0A5F99]/30"
          />
        ))}
      </div>

      {error ? (
        <p className="mt-2 text-[11px] font-semibold text-red-600"role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onVerify(code)}
          disabled={code.length !== 6 || verifying || disabled}
          className="h-9 rounded-[10px] bg-[#0A5F99] px-4 text-xs font-bold text-white transition-colors hover:bg-[#064E75] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {verifying ? "Checkingâ€¦" : "Verify code"}
        </button>
        <button
          type="button"
          onClick={onResend}
          disabled={secondsLeft > 0 || sending}
          className="text-xs font-semibold text-slate-500 hover:text-[#0A5F99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : sending ? "Sendingâ€¦" : "Resend code"}
        </button>
      </div>
    </div>
  );
}

/* â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

export default function VendorPersonalInfoPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [active, setActive] = useState<SectionId>("identity");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchAll, setTouchAll] = useState(false);

  const [idFront, setIdFront] = useState<{ preview: string; dataUrl: string } | null>(null);
  const [idBack, setIdBack] = useState<{ preview: string; dataUrl: string } | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const [phoneToken, setPhoneToken] = useState("");
  const [phoneStatus, setPhoneStatus] = useState<"idle" | "sent" | "verified">("idle");
  const [phoneOtp, setPhoneOtp] = useState({ sending: false, verifying: false, error: "", secondsLeft: 0 });

  const [emailToken, setEmailToken] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "sent" | "verified">("idle");
  const [emailOtp, setEmailOtp] = useState({ sending: false, verifying: false, error: "", secondsLeft: 0 });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const ctx: ClientContext = useMemo(
    () => ({
      phoneVerified: phoneStatus === "verified",
      emailVerified: emailStatus === "verified",
      hasIdFront: Boolean(idFront),
      hasIdBack: Boolean(idBack),
    }),
    [phoneStatus, emailStatus, idFront, idBack],
  );

  const liveErrors = useMemo(() => validateAll(form, ctx), [form, ctx]);
  const visibleErrors = touchAll ? liveErrors : errors;

  /* Prefill an in-progress submission so nobody loses work. */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const headers: Record<string, string> = {};
        try {
          const token = localStorage.getItem("access_token");
          if (token) headers["Authorization"] = `Bearer ${token}`;
        } catch {}
        const res = await fetch("/api/vendor/personal-info", { headers, credentials: "include" });
        const json = await res.json();
        const data = json?.data;
        if (cancelled) return;
        if (data) {
          if (data.status === "SUBMITTED") {
            try {
              sessionStorage.setItem("berry:vendor:identity-submitted", "1");
              document.cookie = "berry_vendor_verified=1; path=/; max-age=3600; SameSite=Lax";
            } catch {}
            setSubmitted(data);
          } else {
            setForm((prev) => ({
              ...prev,
              firstName: data.firstName ?? "",
              fatherName: data.fatherName ?? "",
              grandfatherName: data.grandfatherName ?? "",
              profilePhotoUrl: data.profilePhotoUrl ?? "",
              gender: data.gender ?? "",
              dateOfBirth: data.dateOfBirth ?? "",
              phone: data.phone ?? "",
              alternativePhone: data.alternativePhone ?? "",
              email: data.email ?? "",
              region: data.address?.region ?? "",
              city: data.address?.city ?? "",
              subCity: data.address?.subCity ?? "",
              woreda: data.address?.woreda ?? "",
              houseNumber: data.address?.houseNumber ?? "",
              emergencyContactName: data.emergencyContact?.name ?? "",
              emergencyContactPhone: data.emergencyContact?.phone ?? "",
              emergencyContactRelationship: data.emergencyContact?.relationship ?? "",
            }));
          }
        }
      } catch {
        /* A missing record is the normal first-run case. */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Resend countdowns */
  useEffect(() => {
    if (phoneOtp.secondsLeft <= 0) return;
    const t = setTimeout(
      () => setPhoneOtp((s) => ({ ...s, secondsLeft: s.secondsLeft - 1 })),
      1000,
    );
    return () => clearTimeout(t);
  }, [phoneOtp.secondsLeft]);

  useEffect(() => {
    if (emailOtp.secondsLeft <= 0) return;
    const t = setTimeout(
      () => setEmailOtp((s) => ({ ...s, secondsLeft: s.secondsLeft - 1 })),
      1000,
    );
    return () => clearTimeout(t);
  }, [emailOtp.secondsLeft]);

  const update = useCallback((field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const sectionState = useCallback(
    (section: SectionDef) => {
      const total = section.fields.length;
      const done = section.fields.filter((f) => !liveErrors[f]).length;
      return { total, done, complete: done === total };
    },
    [liveErrors],
  );

  const completedSections = SECTIONS.filter((s) => sectionState(s).complete).length;
  const remainingSections = SECTIONS.length - completedSections;

  /* Profile photo â†’ Cloudinary through the existing upload proxy. */
  const handlePhoto = async (file: File) => {
    setPhotoError("");
    const isImageFile =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif|bmp|svg|avif|heic|heif|ico|tiff?)$/i.test(file.name);
    if (!isImageFile) {
      setPhotoError("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image must be 5 MB or smaller");
      return;
    }
    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read that file"));
        reader.readAsDataURL(file);
      });
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/uploads/image", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ file: dataUrl }),
      });
      const json = await res.json();
      const url = json?.data?.url || json?.url;
      if (!res.ok || !url) throw new Error(json?.message || json?.error || "Upload failed");
      update("profilePhotoUrl", url);
    } catch (err: any) {
      setPhotoError(err.message || "Upload failed. Try again.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  /* ID scans never leave the browser until submit; the server encrypts them. */
  const handleIdDoc = async (side: "front" | "back", file: File) => {
    const key = side === "front" ? "nationalIdFront" : "nationalIdBack";
    const isImageFile =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif|bmp|svg|avif|heic|heif|ico|tiff?)$/i.test(file.name);
    if (!isImageFile) {
      setErrors((prev) => ({ ...prev, [key]: "Please select a valid image file" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, [key]: "Image must be 5 MB or smaller" }));
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read that file"));
      reader.readAsDataURL(file);
    });
    const payload = { preview: dataUrl, dataUrl };
    if (side === "front") setIdFront(payload);
    else setIdBack(payload);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const sendPhoneCode = async () => {
    const valid = normalizeEthiopianPhone(form.phone).valid;
    if (!valid) {
      setErrors((prev) => ({ ...prev, phone: "Enter a valid Ethiopian number first" }));
      return;
    }
    setPhoneOtp((s) => ({ ...s, sending: true, error: "" }));
    try {
      const res = await fetch("/api/vendor/personal-info/phone/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phone: form.phone }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Could not send the code");
      setPhoneStatus("sent");
      setPhoneOtp((s) => ({ ...s, secondsLeft: 30 }));
    } catch (err: any) {
      setPhoneOtp((s) => ({ ...s, error: err.message }));
    } finally {
      setPhoneOtp((s) => ({ ...s, sending: false }));
    }
  };

  const verifyPhoneCode = async (code: string) => {
    setPhoneOtp((s) => ({ ...s, verifying: true, error: "" }));
    try {
      const res = await fetch("/api/vendor/personal-info/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phone: form.phone, code }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "That code was not accepted");
      setPhoneToken(json.data.phoneVerificationToken);
      setPhoneStatus("verified");
      setErrors((prev) => {
        const next = { ...prev };
        delete next.phone;
        return next;
      });
    } catch (err: any) {
      setPhoneOtp((s) => ({ ...s, error: err.message }));
    } finally {
      setPhoneOtp((s) => ({ ...s, verifying: false }));
    }
  };

  const sendEmailCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrors((prev) => ({ ...prev, email: "Enter a valid email address first" }));
      return;
    }
    setEmailOtp((s) => ({ ...s, sending: true, error: "" }));
    try {
      const res = await fetch("/api/vendor/personal-info/email/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: form.email }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Could not send the code");

      if (json.data?.alreadyVerified && json.data?.emailVerificationToken) {
        setEmailToken(json.data.emailVerificationToken);
        setEmailStatus("verified");
        setErrors((prev) => {
          const next = { ...prev };
          delete next.email;
          return next;
        });
        return;
      }
      setEmailStatus("sent");
      setEmailOtp((s) => ({ ...s, secondsLeft: 30 }));
    } catch (err: any) {
      setEmailOtp((s) => ({ ...s, error: err.message }));
    } finally {
      setEmailOtp((s) => ({ ...s, sending: false }));
    }
  };

  const verifyEmailCode = async (code: string) => {
    setEmailOtp((s) => ({ ...s, verifying: true, error: "" }));
    try {
      const res = await fetch("/api/vendor/personal-info/email/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: form.email, code }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "That code was not accepted");
      setEmailToken(json.data.emailVerificationToken);
      setEmailStatus("verified");
      setErrors((prev) => {
        const next = { ...prev };
        delete next.email;
        return next;
      });
    } catch (err: any) {
      setEmailOtp((s) => ({ ...s, error: err.message }));
    } finally {
      setEmailOtp((s) => ({ ...s, verifying: false }));
    }
  };

  const goToSection = (id: SectionId) => {
    // No pre-emptive errors: a section the user just opened is not a mistake.
    setActive(id);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    setTouchAll(true);
    const all = validateAll(form, ctx);
    setErrors(all);
    if (Object.keys(all).length > 0) {
      const firstSection = SECTIONS.find((s) => s.fields.some((f) => all[f]));
      if (firstSection) setActive(firstSection.id);
      setSubmitError("Some fields still need attention before this can be saved.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      try {
        const token = localStorage.getItem("access_token");
        if (token) headers["Authorization"] = `Bearer ${token}`;
      } catch {}

      const res = await fetch("/api/vendor/personal-info", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          fatherName: form.fatherName.trim(),
          grandfatherName: form.grandfatherName.trim(),
          profilePhotoUrl: form.profilePhotoUrl,
          gender: form.gender || undefined,
          dateOfBirth: form.dateOfBirth,
          phone: form.phone,
          phoneVerificationToken: phoneToken || undefined,
          alternativePhone: form.alternativePhone || undefined,
          email: form.email,
          emailVerificationToken: emailToken || undefined,
          region: form.region.trim(),
          city: form.city.trim(),
          subCity: form.subCity.trim(),
          woreda: form.woreda.trim(),
          houseNumber: form.houseNumber.trim(),
          nationalId: form.nationalId.replace(/\s/g, ""),
          nationalIdFront: idFront?.dataUrl,
          nationalIdBack: idBack?.dataUrl,
          emergencyContactName: form.emergencyContactName.trim(),
          emergencyContactPhone: form.emergencyContactPhone,
          emergencyContactRelationship: form.emergencyContactRelationship,
        }),
      });
      const raw = await res.text();
      let json: any = {};
      try {
        json = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          res.status >= 500
            ? "Server is waking up or temporarily unavailable. Please try again in a few seconds."
            : "Unexpected server response. Please try again."
        );
      }

      if (res.status === 422 && Array.isArray(json.errors)) {
        const fieldErrors: Record<string, string> = {};
        for (const item of json.errors) fieldErrors[item.field] = item.message;
        setErrors(fieldErrors);
        const firstSection = SECTIONS.find((s) => s.fields.some((f) => fieldErrors[f]));
        if (firstSection) setActive(firstSection.id);
        const details = json.errors.map((item: any) => item.message).filter(Boolean).join(" â€¢ ");
        setSubmitError(details || json.message || "Some details need attention.");
        return;
      }
      if (!res.ok || !json.success) throw new Error(json.message || "Could not save your information");

      try {
        sessionStorage.setItem("berry:vendor:identity-submitted", "1");
        document.cookie = "berry_vendor_verified=1; path=/; max-age=3600; SameSite=Lax";
        const prevUser = JSON.parse(localStorage.getItem("user") || "{}");
        const nextName = json.data?.fullName || `${form.firstName.trim()} ${form.fatherName.trim()} ${form.grandfatherName.trim()}`.trim();
        const nextPhoto = json.data?.profilePhotoUrl || form.profilePhotoUrl;
        localStorage.setItem("user", JSON.stringify({
          ...prevUser,
          name: nextName,
          fullName: nextName,
          phone: json.data?.phone || form.phone,
          avatarUrl: nextPhoto,
          profilePhotoUrl: nextPhoto,
        }));
      } catch {}

      setSubmitted(json.data);
      setTimeout(() => {
        window.location.assign("/dashboard/vendor");
      }, 600);
    } catch (err: any) {
      setSubmitError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const sectionIndex = SECTIONS.findIndex((s) => s.id === active);
  const isLast = sectionIndex === SECTIONS.length - 1;
  const composedName = [form.firstName, form.fatherName, form.grandfatherName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("");

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  /* Submitted: the record is sealed and read back, not re-edited inline. */
  if (submitted) {
    return <SealedSummary data={submitted} />;
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Pinned like the landing navbar: the header stays visible while the
          long form scrolls beneath it. */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/"className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-berry text-sm text-white">
              
            </span>
            <span className="font-display text-base font-bold tracking-tight text-ink">
              Berry <span className="text-ink-faint">Delivery</span>
            </span>
          </Link>
          <span className="text-xs font-semibold text-ink-muted">
            {completedSections} of {SECTIONS.length} sections complete
          </span>
        </div>

        {/* Progress of the record itself, not decoration. */}
        <div className="h-[3px] w-full bg-line"aria-hidden="true">
          <div
            className="h-full bg-berry transition-[width] duration-300 ease-out"
            style={{ width: `${(completedSections / SECTIONS.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid items-start gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
          {/* Dossier rail: navigation + progress in one object */}
          {/* Offset clears the pinned header (56px + 3px progress + gutter). */}
          <nav aria-label="Sections"className="lg:sticky lg:top-[76px]">
            <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <ul className="space-y-1">
                {SECTIONS.map((section, index) => {
                  const state = sectionState(section);
                  const isActive = section.id === active;
                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => goToSection(section.id)}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                          isActive
                            ? "bg-[#0A5F99] text-white"
                            : "text-slate-700 hover:bg-slate-50",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 flex-none items-center justify-center rounded-full border text-[10px] font-bold tabular-nums",
                            state.complete
                              ? isActive
                                ? "border-white/40 bg-white text-[#0A5F99]"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : isActive
                                ? "border-white/40 text-white"
                                : "border-slate-200 text-slate-400",
                          )}
                          aria-hidden="true"
                        >
                          {state.complete ? "" : index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {section.title}
                          </span>
                          <span
                            className={cn(
                              "block text-[11px] tabular-nums",
                              isActive ? "text-white/70" : "text-slate-400",
                            )}
                          >
                            {state.done} of {state.total}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="mt-3 px-2 text-[11px] leading-relaxed text-slate-400">
              Your ID number is stored encrypted and always shown masked. Only you and authorized
              administrators can open this record.
            </p>
          </nav>

          {/* Section sheet */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            {active === "identity" && (
              <div>
                <EyebrowFreeHeading
                  title="Identity"
                  note="Names exactly as they appear on your Fayda ID."
                />
                <TibebDivider complete={sectionState(SECTIONS[0]).complete} />

                <div className="grid gap-5 sm:grid-cols-[140px_minmax(0,1fr)]">
                  <PhotoWell
                    url={form.profilePhotoUrl}
                    uploading={uploadingPhoto}
                    error={photoError || visibleErrors.profilePhotoUrl || ""}
                    onPick={handlePhoto}
                  />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <FieldShell
                      id="firstName"
                      label="First name"
                      error={visibleErrors.firstName}
                    >
                      <input
                        id="firstName"
                        value={form.firstName}
                        onChange={(e) => update("firstName", e.target.value)}
                        autoComplete="given-name"
                        aria-invalid={Boolean(visibleErrors.firstName)}
                        className={inputClass(Boolean(visibleErrors.firstName))}
                      />
                    </FieldShell>
                    <FieldShell
                      id="fatherName"
                      label="Father's name"
                      error={visibleErrors.fatherName}
                    >
                      <input
                        id="fatherName"
                        value={form.fatherName}
                        onChange={(e) => update("fatherName", e.target.value)}
                        aria-invalid={Boolean(visibleErrors.fatherName)}
                        className={inputClass(Boolean(visibleErrors.fatherName))}
                      />
                    </FieldShell>
                    <FieldShell
                      id="grandfatherName"
                      label="Grandfather's name"
                      error={visibleErrors.grandfatherName}
                    >
                      <input
                        id="grandfatherName"
                        value={form.grandfatherName}
                        onChange={(e) => update("grandfatherName", e.target.value)}
                        aria-invalid={Boolean(visibleErrors.grandfatherName)}
                        className={inputClass(Boolean(visibleErrors.grandfatherName))}
                      />
                    </FieldShell>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Composed name
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-slate-900">
                    {composedName || "â€”"}
                  </p>
                </div>

                <TibebDivider complete={Boolean(form.dateOfBirth && !liveErrors.dateOfBirth)} />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldShell
                    id="dateOfBirth"
                    label="Date of birth"
                    error={visibleErrors.dateOfBirth}
                    hint="Must be 18 or older"
                  >
                    <input
                      id="dateOfBirth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => update("dateOfBirth", e.target.value)}
                      max={new Date().toISOString().slice(0, 10)}
                      aria-invalid={Boolean(visibleErrors.dateOfBirth)}
                      className={inputClass(Boolean(visibleErrors.dateOfBirth))}
                    />
                  </FieldShell>

                  <FieldShell id="gender"label="Gender"optional>
                    <select
                      id="gender"
                      value={form.gender}
                      onChange={(e) => update("gender", e.target.value)}
                      className={inputClass()}
                    >
                      {GENDERS.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </FieldShell>
                </div>
              </div>
            )}

            {active === "contact" && (
              <div>
                <EyebrowFreeHeading
                  title="Contact"
                  note="We verify both channels before the record can be submitted."
                />
                <TibebDivider complete={!liveErrors.phone} />

                <div className="grid gap-5">
                  <FieldShell
                    id="phone"
                    label="Phone number"
                    error={visibleErrors.phone}
                    hint="+251"
                  >
                    <div className="flex gap-2">
                      <div className="flex h-10 flex-none items-center gap-1.5 rounded-[10px] border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-slate-600">
                        <span aria-hidden="true">ðŸ‡ªðŸ‡¹</span> +251
                      </div>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        placeholder="911 223 344"
                        value={form.phone}
                        onChange={(e) => {
                          update("phone", e.target.value);
                          if (phoneStatus === "verified") {
                            setPhoneStatus("idle");
                            setPhoneToken("");
                          }
                        }}
                        aria-invalid={Boolean(visibleErrors.phone)}
                        className={cn(inputClass(Boolean(visibleErrors.phone)), "flex-1")}
                      />
                      {phoneStatus === "verified" ? (
                        <div className="flex flex-none items-center">
                          <VerifiedChip>
                            Verified {form.phone.slice(-3).padStart(form.phone.length, "â€¢")}
                          </VerifiedChip>
                        </div>
                      ) : normalizeEthiopianPhone(form.phone).valid ? (
                        <div className="flex flex-none items-center">
                          <VerifiedChip>Valid number</VerifiedChip>
                        </div>
                      ) : null}
                    </div>
                  </FieldShell>

                  {phoneStatus === "sent" && (
                    <OtpStrip
                      label={form.phone}
                      disabled={false}
                      sending={phoneOtp.sending}
                      verifying={phoneOtp.verifying}
                      error={phoneOtp.error}
                      secondsLeft={phoneOtp.secondsLeft}
                      onVerify={verifyPhoneCode}
                      onResend={sendPhoneCode}
                      onCancel={() => {
                        setPhoneStatus("idle");
                        setPhoneOtp({ sending: false, verifying: false, error: "", secondsLeft: 0 });
                      }}
                    />
                  )}

                  <TibebDivider complete={!liveErrors.email} />

                  <FieldShell
                    id="email"
                    label="Email address"
                    error={visibleErrors.email}
                  >
                    <div className="flex gap-2">
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => {
                          update("email", e.target.value);
                          if (emailStatus === "verified") {
                            setEmailStatus("idle");
                            setEmailToken("");
                          }
                        }}
                        aria-invalid={Boolean(visibleErrors.email)}
                        className={cn(inputClass(Boolean(visibleErrors.email)), "flex-1")}
                      />
                      {emailStatus === "verified" ? (
                        <div className="flex flex-none items-center">
                          <VerifiedChip>Verified</VerifiedChip>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={sendEmailCode}
                          disabled={emailOtp.sending}
                          className="h-10 flex-none rounded-[10px] border border-[#0A5F99] px-4 text-xs font-bold text-[#0A5F99] transition-colors hover:bg-[#0A5F99] hover:text-white disabled:opacity-40"
                        >
                          {emailOtp.sending ? "Sendingâ€¦" : "Send code"}
                        </button>
                      )}
                    </div>
                  </FieldShell>

                  {emailStatus === "sent" && (
                    <OtpStrip
                      label={form.email}
                      disabled={false}
                      sending={emailOtp.sending}
                      verifying={emailOtp.verifying}
                      error={emailOtp.error}
                      secondsLeft={emailOtp.secondsLeft}
                      onVerify={verifyEmailCode}
                      onResend={sendEmailCode}
                      onCancel={() => {
                        setEmailStatus("idle");
                        setEmailOtp({ sending: false, verifying: false, error: "", secondsLeft: 0 });
                      }}
                    />
                  )}

                  <TibebDivider complete={Boolean(form.alternativePhone) && !liveErrors.alternativePhone} />

                  <FieldShell
                    id="alternativePhone"
                    label="Alternative phone"
                    optional
                    error={visibleErrors.alternativePhone}
                  >
                    <input
                      id="alternativePhone"
                      type="tel"
                      inputMode="tel"
                      placeholder="0921 334 455"
                      value={form.alternativePhone}
                      onChange={(e) => update("alternativePhone", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.alternativePhone)}
                      className={inputClass(Boolean(visibleErrors.alternativePhone))}
                    />
                  </FieldShell>
                </div>
              </div>
            )}

            {active === "address" && (
              <div>
                <EyebrowFreeHeading
                  title="Home address"
                  note="Where you live in Ethiopia, from region down to house number."
                />
                <TibebDivider complete={sectionState(SECTIONS[2]).complete} />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldShell id="region"label="Region"error={visibleErrors.region}>
                    <input
                      id="region"
                      placeholder="Addis Ababa"
                      value={form.region}
                      onChange={(e) => update("region", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.region)}
                      className={inputClass(Boolean(visibleErrors.region))}
                    />
                  </FieldShell>
                  <FieldShell id="city"label="City"error={visibleErrors.city}>
                    <input
                      id="city"
                      placeholder="Addis Ababa"
                      value={form.city}
                      onChange={(e) => update("city", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.city)}
                      className={inputClass(Boolean(visibleErrors.city))}
                    />
                  </FieldShell>
                  <FieldShell id="subCity"label="Sub-city"error={visibleErrors.subCity}>
                    <input
                      id="subCity"
                      placeholder="Bole"
                      value={form.subCity}
                      onChange={(e) => update("subCity", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.subCity)}
                      className={inputClass(Boolean(visibleErrors.subCity))}
                    />
                  </FieldShell>
                  <FieldShell id="woreda"label="Woreda"error={visibleErrors.woreda}>
                    <input
                      id="woreda"
                      placeholder="Woreda 05"
                      value={form.woreda}
                      onChange={(e) => update("woreda", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.woreda)}
                      className={inputClass(Boolean(visibleErrors.woreda))}
                    />
                  </FieldShell>
                  <FieldShell id="houseNumber"label="House number"error={visibleErrors.houseNumber}>
                    <input
                      id="houseNumber"
                      placeholder="New / old house number"
                      value={form.houseNumber}
                      onChange={(e) => update("houseNumber", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.houseNumber)}
                      className={inputClass(Boolean(visibleErrors.houseNumber))}
                    />
                  </FieldShell>
                </div>
              </div>
            )}

            {active === "fayda" && (
              <div>
                <EyebrowFreeHeading
                  title="Fayda national ID"
                  note="We encrypt the number and the scans before storing them."
                />
                <TibebDivider complete={sectionState(SECTIONS[3]).complete} />

                <FieldShell
                  id="nationalId"
                  label="Fayda ID number"
                  error={visibleErrors.nationalId}
                  hint="12 digits"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id="nationalId"
                      inputMode="numeric"
                      placeholder="0000 0000 0000"
                      value={form.nationalId}
                      onChange={(e) => update("nationalId", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.nationalId)}
                      className={cn(inputClass(Boolean(visibleErrors.nationalId)), "max-w-[240px] font-mono tabular-nums")}
                    />
                    {/^\d{12}$/.test(form.nationalId.replace(/\s/g, "")) ? (
                      <span
                        className="rounded-md px-2.5 py-1 font-mono text-xs tabular-nums text-slate-700"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(45deg, #fbf1f5 0 6px, #f7e8ef 6px 12px)",
                        }}
                        aria-label="Masked ID number"
                      >
                        {"â€¢â€¢â€¢â€¢"} {"â€¢â€¢â€¢â€¢"} {form.nationalId.replace(/\s/g, "").slice(-4)}
                      </span>
                    ) : null}
                  </div>
                </FieldShell>

                <div className="mt-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <IdHalves
                        side="front"
                        label="Front"
                        doc={idFront}
                        error={visibleErrors.nationalIdFront}
                        onPick={handleIdDoc}
                      />
                      <IdHalves
                        side="back"
                        label="Back"
                        doc={idBack}
                        error={visibleErrors.nationalIdBack}
                        onPick={handleIdDoc}
                      />
                    </div>
                    <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                      JPG, PNG or WebP, up to 5 MB each. Stored encrypted on our server â€” never on a
                      public image host. Only you and authorized administrators can open them.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {active === "emergency" && (
              <div>
                <EyebrowFreeHeading
                  title="Emergency contact"
                  note="Someone we can reach if there is an incident during a delivery."
                />
                <TibebDivider complete={sectionState(SECTIONS[4]).complete} />

                <div className="grid gap-4 sm:grid-cols-3">
                  <FieldShell
                    id="emergencyContactName"
                    label="Full name"
                    error={visibleErrors.emergencyContactName}
                  >
                    <input
                      id="emergencyContactName"
                      value={form.emergencyContactName}
                      onChange={(e) => update("emergencyContactName", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.emergencyContactName)}
                      className={inputClass(Boolean(visibleErrors.emergencyContactName))}
                    />
                  </FieldShell>
                  <FieldShell
                    id="emergencyContactPhone"
                    label="Phone number"
                    error={visibleErrors.emergencyContactPhone}
                  >
                    <input
                      id="emergencyContactPhone"
                      type="tel"
                      inputMode="tel"
                      placeholder="0911 223 344"
                      value={form.emergencyContactPhone}
                      onChange={(e) => update("emergencyContactPhone", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.emergencyContactPhone)}
                      className={inputClass(Boolean(visibleErrors.emergencyContactPhone))}
                    />
                  </FieldShell>
                  <FieldShell
                    id="emergencyContactRelationship"
                    label="Relationship"
                    error={visibleErrors.emergencyContactRelationship}
                  >
                    <select
                      id="emergencyContactRelationship"
                      value={form.emergencyContactRelationship}
                      onChange={(e) => update("emergencyContactRelationship", e.target.value)}
                      aria-invalid={Boolean(visibleErrors.emergencyContactRelationship)}
                      className={inputClass(Boolean(visibleErrors.emergencyContactRelationship))}
                    >
                      {RELATIONSHIPS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </FieldShell>
                </div>
              </div>
            )}

            {submitError ? (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
              >
                {submitError}
              </div>
            ) : null}

            {/* Section footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => goToSection(SECTIONS[Math.max(sectionIndex - 1, 0)].id)}
                disabled={sectionIndex === 0}
                className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-300 disabled:opacity-40"
              >
                Back
              </button>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {remainingSections === 0
                    ? "Everything is in place"
                    : `${remainingSections} section${remainingSections === 1 ? "" : "s"} left`}
                </span>
                {isLast ? (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={submitting}
                    className="h-10 rounded-xl bg-[#0A5F99] px-5 text-sm font-bold text-white transition-colors hover:bg-[#064E75] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {submitting ? "Savingâ€¦" : "Submit information"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => goToSection(SECTIONS[Math.min(sectionIndex + 1, SECTIONS.length - 1)].id)}
                    className="h-10 rounded-xl bg-[#0A5F99] px-5 text-sm font-bold text-white transition-colors hover:bg-[#064E75]"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

/* â”€â”€ Photo well â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function PhotoWell({
  url,
  uploading,
  error,
  onPick,
}: {
  url: string;
  uploading: boolean;
  error: string;
  onPick: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold text-slate-700">Profile photo</span>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl border bg-slate-50/70 transition-colors",
          error ? "border-red-300" : "border-slate-200 hover:border-[#0A5F99]/40",
        )}
        aria-label={url ? "Replace profile photo" : "Add a profile photo"}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img loading="lazy"decoding="async"src={url} alt="Profile photo preview"className="h-full w-full object-cover" />
        ) : (
          <svg viewBox="0 0 100 125"className="h-full w-full p-3"aria-hidden="true">
            <rect x="0"y="0"width="100"height="125"fill="none" />
            <g stroke="#0A5F99"strokeOpacity="0.35"fill="none">
              <ellipse cx="50"cy="52"rx="24"ry="30"strokeDasharray="3 3" />
              <line x1="18"y1="44"x2="82"y2="44"strokeDasharray="2 4" />
              <circle cx="50"cy="44"r="18" />
              <path d="M28 92c6-14 16-20 22-20s16 6 22 20" />
              <path d="M8 8h10M8 8v10M92 8H82M92 8v10M8 117h10M8 117v-10M92 117H82M92 117v-10"strokeOpacity="0.5" />
            </g>
          </svg>
        )}
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-[11px] font-semibold text-slate-600">
            Uploadingâ€¦
          </span>
        ) : null}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
      {error ? <p className="mt-1 text-[11px] font-semibold text-red-600">{error}</p> : null}
    </div>
  );
}

/* â”€â”€ ID document halves â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function IdHalves({
  side,
  label,
  doc,
  error,
  onPick,
}: {
  side: "front" | "back";
  label: string;
  doc: { preview: string; dataUrl: string } | null;
  error?: string;
  onPick: (side: "front" | "back", file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex aspect-[8/5] w-full items-center justify-center overflow-hidden rounded-xl border bg-slate-50/70 transition-colors",
          error ? "border-red-300" : "border-slate-200 hover:border-[#0A5F99]/40",
          side === "front" ? "sm:rounded-r-md" : "sm:rounded-l-md",
        )}
        aria-label={`${label} of national ID`}
      >
        {doc ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy"decoding="async"
              src={doc.preview}
              alt={`${label} of national ID preview`}
              className="h-full w-full object-cover grayscale"
            />
            <span className="absolute inset-0 bg-[#0A5F99]/35"aria-hidden="true" />
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#0A5F99]">
              <svg className="h-3 w-3"viewBox="0 0 20 20"fill="currentColor"aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M10 1a4 4 0 00-4 4v3H5a2 2 0 00-2 2v7a2 2 0 002 2h10a2 2 0 002-2v-7a2 2 0 00-2-2h-1V5a4 4 0 00-4-4zm2 7V5a2 2 0 10-4 0v3h4z"
                  clipRule="evenodd"
                />
              </svg>
              Encrypted on save
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-1 px-3 text-center">
            <svg
              className="h-6 w-6 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <rect x="3"y="6"width="18"height="12"rx="2" />
              <circle cx="8.5"cy="12"r="1.6" />
              <path d="M13 10h4M13 13h4" />
            </svg>
            <span className="text-[11px] font-semibold text-slate-500">Add {label.toLowerCase()}</span>
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(side, file);
          e.target.value = "";
        }}
      />
      {error ? <p className="mt-1 text-[11px] font-semibold text-red-600">{error}</p> : null}
    </div>
  );
}

/* â”€â”€ Sealed read-back â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function SealedSummary({ data }: { data: any }) {
  const rows = [
    { label: "Full name", value: data.fullName },
    { label: "Date of birth", value: data.dateOfBirth },
    { label: "Phone", value: data.phone },
    { label: "Alternative phone", value: data.alternativePhone || "â€”" },
    { label: "Email", value: data.email },
    {
      label: "Address",
      value: [data.address?.region, data.address?.city, data.address?.subCity, data.address?.woreda, data.address?.houseNumber]
        .filter(Boolean)
        .join(", "),
    },
    { label: "Fayda ID", value: data.nationalId?.masked },
    {
      label: "Emergency contact",
      value: `${data.emergencyContact?.name} Â· ${data.emergencyContact?.phone}`,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-line bg-surface-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/"className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-berry text-sm text-white">
              
            </span>
            <span className="font-display text-base font-bold tracking-tight text-ink">
              Berry <span className="text-ink-faint">Delivery</span>
            </span>
          </Link>
          <VerifiedChip>Submitted</VerifiedChip>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-4">
            {data.profilePhotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img loading="lazy"decoding="async"
                src={data.profilePhotoUrl}
                alt="Profile photo"
                className="h-20 w-16 rounded-xl object-cover"
              />
            ) : null}
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold tracking-tight">{data.fullName}</h1>
              <p className="mt-1 text-sm text-slate-500">
                Vendor identity record submitted
                {data.submittedAt ? ` on ${new Date(data.submittedAt).toLocaleDateString()}` : ""}
              </p>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-slate-100">
            {rows.map((row) => (
              <div key={row.label} className="grid grid-cols-[150px_minmax(0,1fr)] gap-4 py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {row.label}
                </dt>
                <dd className="text-sm text-slate-800">{row.value || "â€”"}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Your ID number stays encrypted and masked. Scans are only decrypted for you and
            authorized administrators.
          </p>

          <div className="mt-6 flex items-center justify-between gap-3">
            <a
              href="/dashboard/vendor"
              className="inline-flex h-10 items-center rounded-xl bg-[#0A5F99] px-5 text-sm font-bold text-white transition-colors hover:bg-[#064E75]"
            >
              Go to vendor dashboard
            </a>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="text-xs font-semibold text-slate-500 hover:text-[#0A5F99]"
            >
              Review again
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
