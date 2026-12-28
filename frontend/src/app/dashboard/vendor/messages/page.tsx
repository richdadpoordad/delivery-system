"use client";

export const dynamic = 'force-dynamic';

import React from "react";
import VendorShell from "@/components/dashboard/VendorShell";
import CrossDashboardMessages from "@/components/dashboard/CrossDashboardMessages";

const quickReplies = [
  "Order is ready for pickup!",
  "Preparing now — ready in 8 mins.",
  "Thank you for ordering with Smart Delivery System!",
];

export default function VendorMessagesPage() {
  return (
    <VendorShell
      breadcrumb="Messages & Support"
      title="Messages & Support"
      subtitle="Live chat with Customers, Drivers, and Berry Partner Support."
    >
      <CrossDashboardMessages role="vendor" quickReplies={quickReplies} />
    </VendorShell>
  );
}
