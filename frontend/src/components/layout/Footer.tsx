import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";

const footerLinks = {
  Company: [
    { label: "About Us", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Press", href: "#" },
  ],
  Partners: [
    { label: "Become a Vendor", href: "#" },
    { label: "Drive with Us", href: "#" },
    { label: "Merchant Login", href: "#" },
  ],
  Support: [
    { label: "Help Centre", href: "#" },
    { label: "Contact Us", href: "#contact" },
    { label: "Report an Issue", href: "#contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-200 text-slate-600">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-16 border-b border-slate-200">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-5">
            <Link
              href="/"
              className="flex items-center gap-2 font-display font-bold text-xl text-slate-900 hover:opacity-80 transition-opacity"
            >
               Berry
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed max-w-[180px]">
              Fast, reliable delivery across Ethiopia.
            </p>
            <div className="flex gap-3">
              {["ð•", "f", "â—‰", "in"].map((icon) => (
                <a
                  key={icon}
                  href="#"
                  className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:border-slate-900:border-gray-500 hover:text-slate-900:text-white transition-all duration-200 text-sm font-bold"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-slate-900 font-semibold text-sm mb-4 font-display">
                {group}
              </h4>
              <ul className="space-y-3 list-none p-0 m-0">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-slate-500 hover:text-slate-900:text-white transition-colors duration-200"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Â© {new Date().getFullYear()} Smart Delivery System. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#0A5F99] animate-pulse" />
            <span>All systems operational</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
