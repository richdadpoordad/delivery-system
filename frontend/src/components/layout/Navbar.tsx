"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { useAuthUser } from "@/lib/useAuthUser";
import { dashboardPath } from "@/lib/dashboard-path";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Categories", href: "#food-types" },
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Payments", href: "#payments" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { user, displayName, initials } = useAuthUser(true);
  const userDashboardHref = user ? dashboardPath(user.role || "customer") : "/login";

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (window.innerWidth >= 768) setOpen(false);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-[90] w-full transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg shadow-slate-200/50 border-b border-slate-200"
          : "bg-white/80 backdrop-blur-sm border-b border-slate-100",
      )}
    >
      <Container>
        <nav className="flex items-center justify-between h-20 px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold shadow-sm transition-transform duration-200 group-hover:scale-105",
                "bg-[#7a1c44] text-white",
              )}
            >
              🍇
            </div>
            <span
              className={cn(
                "font-display font-bold text-lg tracking-tight transition-colors",
                "text-slate-900",
              )}
            >
              Berry <span className="text-[#7a1c44]">Delivery</span>
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-8 list-none m-0 p-0">
            {navLinks.map((link) => {
              const isExternal = link.href.startsWith("/");
              return (
                <li key={link.href}>
                  {isExternal ? (
                    <Link
                      href={link.href}
                      className={cn(
                        "text-sm font-medium transition-all duration-200 relative group",
                        "text-slate-600 hover:text-slate-900:text-white",
                      )}
                    >
                      {link.label}
                      <span
                        className={cn(
                          "absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full",
                          "bg-[#7a1c44]",
                        )}
                      />
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      className={cn(
                        "text-sm font-medium transition-all duration-200 relative group",
                        "text-slate-600 hover:text-slate-900:text-white",
                      )}
                    >
                      {link.label}
                      <span
                        className={cn(
                          "absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full",
                          "bg-[#7a1c44]",
                        )}
                      />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <ProfileMenu
                initials={initials}
                name={displayName || user.email || "Account"}
                subtitle={user.role ? `${String(user.role).toUpperCase()} • Dashboard` : "Signed In"}
                profileHref={userDashboardHref}
                profileLabel="Go to Dashboard"
              />
            ) : (
              <Link
                href="/login"
                className={cn(
                  "inline-flex items-center h-10 px-5 rounded-xl border text-sm font-bold transition-all duration-200 shadow-sm hover:shadow-md active:scale-95",
                  "border-slate-300 text-slate-700 hover:border-slate-900 hover:text-slate-900:border-slate-500:text-white",
                )}
              >
                Log in
              </Link>
            )}
          </div>

          {/* Mobile: hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              className={cn(
                "p-2 rounded-lg transition-colors",
                "text-slate-600 hover:text-slate-900 hover:bg-slate-100:text-white:bg-slate-800",
              )}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {open ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300",
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <Container>
          <div
            className={cn(
              "pb-5 pt-2 border-t space-y-1",
              "border-slate-200 bg-white",
            )}
          >
            {navLinks.map((link) => {
              const isPage = link.href.startsWith("/");
              return isPage ? (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    "text-slate-700 hover:text-slate-900 hover:bg-slate-100:text-white:bg-slate-800",
                  )}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    "text-slate-700 hover:text-slate-900 hover:bg-slate-100:text-white:bg-slate-800",
                  )}
                >
                  {link.label}
                </a>
              );
            })}

            <div
              className={cn(
                "pt-3 border-t flex flex-col gap-2",
                "border-slate-200",
              )}
            >
              {user ? (
                <Link
                  href={userDashboardHref}
                  onClick={() => setOpen(false)}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-center bg-[#7a1c44] text-white hover:bg-[#611435] transition-colors"
                >
                  {displayName || "Go to Dashboard"} →
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "w-full py-2.5 rounded-xl text-sm font-bold text-center border transition-colors",
                    "border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900:bg-slate-800:text-white",
                  )}
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </Container>
      </div>
    </header>
  );
}
