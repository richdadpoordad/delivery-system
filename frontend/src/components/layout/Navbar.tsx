"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Container from "@/components/ui/Container";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { useAuthUser } from "@/lib/useAuthUser";
import { dashboardPath } from "@/lib/dashboard-path";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";
import { Moon, Sun, ShoppingCart } from "lucide-react";
import { getCustomerCartCount } from "@/lib/customer-store";

const navLinks = [
  { label: "Categories", href: "#food-types" },
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Payments", href: "#payments" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const { user, displayName, initials } = useAuthUser(true);
  const userDashboardHref = user ? dashboardPath(user.role || "customer") : "/login";
  const cartHref = user ? "/dashboard/customer/cart" : "/login?mode=register";
  const hideNavLinks =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/register-email" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email";

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const readCount = () => {
      try {
        const customerCount = getCustomerCartCount();
        let previewCount = 0;
        const previewRaw = localStorage.getItem("berry_preview_cart");
        if (previewRaw) {
          const parsed = JSON.parse(previewRaw);
          if (Array.isArray(parsed)) {
            previewCount = parsed.reduce((sum: number, it: any) => sum + (Number(it?.qty) || Number(it?.quantity) || 0), 0);
          }
        }
        setCartCount(previewCount > 0 ? previewCount : customerCount);
      } catch {
        setCartCount(0);
      }
    };
    readCount();
    window.addEventListener("storage", readCount);
    window.addEventListener("berry-cart-updated", readCount as EventListener);
    const t = window.setInterval(readCount, 1500);
    return () => {
      window.removeEventListener("storage", readCount);
      window.removeEventListener("berry-cart-updated", readCount as EventListener);
      window.clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (window.innerWidth >= 768) setOpen(false);
  }, []);

  // Prefetch auth and dashboard entry routes on idle for instant navigation
  useEffect(() => {
    let cancelled = false;
    const targets = ["/login", "/register", userDashboardHref];
    const prefetchAll = () => {
      if (cancelled) return;
      for (const href of targets) {
        if (href && href !== pathname) {
          try { router.prefetch(href); } catch {}
        }
      }
    };
    const w = typeof window !== "undefined" ? (window as any) : null;
    if (w && typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => { cancelled = true; w.cancelIdleCallback?.(id); };
    }
    const t = setTimeout(prefetchAll, 200);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router, pathname, userDashboardHref]);

  return (
    <header
      className={cn(
        "sticky top-0 z-[90] w-full transition-all duration-300",
        isDark
          ? scrolled
            ? "bg-slate-950/95 backdrop-blur-md shadow-lg border-b border-slate-800"
            : "bg-slate-950 border-b border-slate-800"
          : scrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg shadow-slate-200/50 border-b border-slate-200"
            : "bg-white border-b border-slate-100",
      )}
    >
      <Container>
        <nav className="flex items-center justify-between h-20 px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <img loading="eager" decoding="async" fetchPriority="high" src="/images/logo.png" alt="Berry Delivery logo" className="h-10 w-auto rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.02]" />
            <span className={cn("font-display font-bold text-lg tracking-tight", isDark ? "text-white" : "text-slate-900")}>
              Berry <span className={isDark ? "text-slate-300" : "text-slate-700"}>Delivery</span>
            </span>
          </Link>

          {/* Desktop links */}
          {!hideNavLinks && (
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
                          isDark ? "text-slate-300 hover:text-white" : "text-slate-700 hover:text-black",
                        )}
                      >
                        {link.label}
                        <span
                          className={cn(
                            "absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full",
                            isDark ? "bg-sky-400" : "bg-[#0A5F99]",
                          )}
                        />
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className={cn(
                          "text-sm font-medium transition-all duration-200 relative group",
                          isDark ? "text-slate-300 hover:text-white" : "text-slate-700 hover:text-black",
                        )}
                      >
                        {link.label}
                        <span
                          className={cn(
                            "absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full",
                            isDark ? "bg-sky-400" : "bg-[#0A5F99]",
                          )}
                        />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href={cartHref}
              aria-label="Cart"
              className={cn(
                "relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                isDark ? "border-slate-700 text-slate-200 hover:bg-slate-800" : "border-slate-300 text-slate-700 hover:bg-slate-100",
              )}
            >
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow-sm">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={toggle}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                isDark ? "border-slate-700 text-yellow-300 hover:bg-slate-800" : "border-slate-300 text-slate-700 hover:bg-slate-100",
              )}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <ProfileMenu
                initials={initials}
                name={displayName || user.email || "Account"}
                subtitle={user.role ? `${String(user.role).toUpperCase()} â€¢ Dashboard` : "Signed In"}
                profileHref={userDashboardHref}
                profileLabel="Go to Dashboard"
              />
            ) : null}
          </div>

          {/* Mobile: hamburger */}
          {!hideNavLinks && (
            <div className="md:hidden flex items-center gap-2">
              <Link
                href={cartHref}
                aria-label="Cart"
                className={cn("relative p-2 rounded-lg border transition-colors", isDark ? "border-slate-700 text-slate-200 hover:bg-slate-800" : "border-slate-300 text-slate-700 hover:bg-slate-100")}
              >
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[9px] font-bold leading-none flex items-center justify-center shadow-sm">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
              <button
                onClick={toggle}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className={cn("p-2 rounded-lg border transition-colors", isDark ? "border-slate-700 text-yellow-300 hover:bg-slate-800" : "border-slate-300 text-slate-700 hover:bg-slate-100")}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setOpen(!open)}
                aria-label="Toggle menu"
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  isDark ? "text-slate-200 hover:bg-slate-800" : "text-slate-700 hover:text-black hover:bg-slate-100",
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
          )}
        </nav>
      </Container>

      {/* Mobile menu */}
      {!hideNavLinks && (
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
                    "text-slate-800 hover:text-black hover:bg-slate-100",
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
                    "text-slate-800 hover:text-black hover:bg-slate-100",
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
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-center bg-[#0A5F99] text-white hover:bg-[#064E75] transition-colors"
                >
                  {displayName || "Go to Dashboard"} â†’
                </Link>
              ) : null}
            </div>
          </div>
        </Container>
        </div>
      )}
    </header>
  );
}

