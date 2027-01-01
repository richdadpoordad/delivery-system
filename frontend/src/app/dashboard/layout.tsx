"use client";

export const dynamic = 'force-dynamic';

import "./layout.css";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#6675A5]">{children}</div>;
}
