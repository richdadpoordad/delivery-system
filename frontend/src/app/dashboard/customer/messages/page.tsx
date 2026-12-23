"use client";

export const dynamic = 'force-dynamic';

import React from "react";
import CustomerShell from "@/components/dashboard/CustomerShell";
import CrossDashboardMessages from "@/components/dashboard/CrossDashboardMessages";

const quickReplies = [
  "Please leave the order at the main gate.",
  "What is the estimated arrival time?",
  "Thank you!",
];

export default function CustomerMessagesPage() {
  return (
    <CustomerShell>
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Messages &amp; Support
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Live chat with your Vendor, assigned Driver, and Berry Support.
        </p>
      </div>
      <CrossDashboardMessages role="customer" quickReplies={quickReplies} />
    </CustomerShell>
  );
}
