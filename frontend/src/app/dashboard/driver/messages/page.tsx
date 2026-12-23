"use client";

export const dynamic = 'force-dynamic';

import React from "react";
import DriverShell from "@/components/dashboard/DriverShell";
import CrossDashboardMessages from "@/components/dashboard/CrossDashboardMessages";

const quickReplies = [
  "I have arrived at the restaurant for pickup.",
  "On my way to your delivery location!",
  "I am outside at the main gate.",
];

export default function DriverMessagesPage() {
  return (
    <DriverShell
      breadcrumb="Messages"
      title="Messages & Dispatch Chat"
      subtitle="Live chat with Customers, Vendors, and Admin Dispatch Support."
    >
      <CrossDashboardMessages role="driver" quickReplies={quickReplies} />
    </DriverShell>
  );
}
