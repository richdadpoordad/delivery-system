"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import { getInitials, logoutUser, useAuthUser } from "@/lib/useAuthUser";

interface ProfileMenuProps {
  initials?: string;
  name?: string;
  subtitle?: string;
  subtitleClassName?: string;
  compact?: boolean;
  onDarkHeader?: boolean;
  profileHref?: string;
  profileLabel?: string;
  onProfileClick?: () => void;
}

export default function ProfileMenu({
  initials: fallbackInitials = "U",
  name: fallbackName = "Account",
  subtitle: fallbackSubtitle,
  subtitleClassName = "text-slate-500",
  compact = false,
  onDarkHeader = false,
  profileHref,
  profileLabel = "Profile & Settings",
  onProfileClick,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { user, displayName, avatarSrc, roleLabel } = useAuthUser(false);

  const resolvedName = displayName || fallbackName;
  const resolvedInitials = displayName
    ? getInitials(displayName, fallbackInitials)
    : fallbackInitials;
  const resolvedSubtitle =
    roleLabel || fallbackSubtitle || (user?.email ? user.email : undefined);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarSrc]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutUser();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={resolvedName}
        className={`flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl transition cursor-pointer ${
          onDarkHeader ? "hover:bg-white/15" : "hover:bg-slate-50"
        }`}
      >
        {avatarSrc && !imgFailed ? (
          <img loading="lazy" decoding="async"
            src={avatarSrc}
            alt={resolvedName}
            onError={() => setImgFailed(true)}
            className={`w-8 h-8 rounded-full object-cover shrink-0 ${
              onDarkHeader ? "border border-white/30" : "border border-slate-200"
            }`}
          />
        ) : (
          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
            onDarkHeader ? "bg-white/20 text-white" : "bg-[#282C4B] text-white"
          }`}>
            {resolvedInitials}
          </div>
        )}
        {!compact && (
          <div className="hidden md:block text-left leading-tight">
            <div className={`text-xs font-bold max-w-[150px] truncate ${
              onDarkHeader ? "text-white" : "text-slate-900"
            }`}>
              {resolvedName}
            </div>
            {resolvedSubtitle && (
              <div className={`text-[10px] font-semibold max-w-[150px] truncate ${
                onDarkHeader ? "text-sky-100/85" : subtitleClassName
              }`}>
                {resolvedSubtitle}
              </div>
            )}
          </div>
        )}
        <ChevronDown
          size={14}
          className={`transition-transform duration-150 ${
            onDarkHeader ? "text-sky-100/80" : "text-slate-400"
          } ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-xl py-2 z-50"
        >
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2.5">
            {avatarSrc && !imgFailed ? (
              <img loading="lazy" decoding="async"
                src={avatarSrc}
                alt={resolvedName}
                onError={() => setImgFailed(true)}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#282C4B] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {resolvedInitials}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{resolvedName}</p>
              {user?.email ? (
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
              ) : resolvedSubtitle ? (
                <p className={`text-[11px] font-medium truncate mt-0.5 ${subtitleClassName}`}>
                  {resolvedSubtitle}
                </p>
              ) : null}
            </div>
          </div>

          <div className="py-1">
            {profileHref ? (
              <Link
                href={profileHref}
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#eff6ff] hover:text-[#282C4B] transition-colors"
              >
                <User size={15} />
                <span>{profileLabel}</span>
              </Link>
            ) : onProfileClick ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onProfileClick();
                }}
                role="menuitem"
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#eff6ff] hover:text-[#282C4B] transition-colors cursor-pointer"
              >
                <Settings size={15} />
                <span>{profileLabel}</span>
              </button>
            ) : null}
          </div>

          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              role="menuitem"
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <LogOut size={15} />
              <span>{loggingOut ? "Signing out..." : "Log Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
