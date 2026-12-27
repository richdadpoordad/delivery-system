"use client";

import React, { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { logoutUser, useAuthUser } from "@/lib/useAuthUser";

interface SidebarProfileFooterProps {
  fallbackRole?: string;
}

export default function SidebarProfileFooter({
  fallbackRole = "Member",
}: SidebarProfileFooterProps) {
  const { user, displayName, initials, avatarSrc, roleLabel } = useAuthUser(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarSrc]);

  const resolvedName = displayName || "Account";
  const resolvedSub = user?.email || roleLabel || fallbackRole;

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutUser();
  };

  return (
    <div className="p-4 border-t border-white/15 flex items-center gap-3 shrink-0">
      {avatarSrc && !imgFailed ? (
        <img loading="lazy" decoding="async"
          src={avatarSrc}
          alt={resolvedName}
          onError={() => setImgFailed(true)}
          className="w-9 h-9 rounded-full object-cover border border-white/30 shrink-0"
        />
      ) : (
        <div className="w-9 h-9 rounded-full bg-white/20 text-white font-bold text-xs flex items-center justify-center shrink-0">
          {initials}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-white truncate">
          {resolvedName}
        </div>
        <div className="text-[11px] text-sky-100/80 truncate">
          {resolvedSub}
        </div>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        title="Sign out"
        aria-label="Sign out"
        className="p-1.5 rounded-lg text-sky-100/80 hover:text-white hover:bg-white/15 transition disabled:opacity-50 cursor-pointer shrink-0"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}
