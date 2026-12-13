"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
} from "lucide-react";
import Link from "next/link";

interface PayoutMethod {
  id: string;
  type: "bank" | "wallet" | "card";
  name: string;
  account: string;
  isDefault: boolean;
  status: "verified" | "pending" | "failed";
}

interface PayoutHistory {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: "completed" | "pending" | "failed";
  transactionId: string;
}

export default function PayoutsPage() {
  const [payoutMethods, setPayoutMethods] = useState<PayoutMethod[]>([
    {
      id: "1",
      type: "bank",
      name: "Bank Account",
      account: "Chase • ••••4532",
      isDefault: true,
      status: "verified",
    },
    {
      id: "2",
      type: "wallet",
      name: "Digital Wallet",
      account: "PayPal • john@example.com",
      isDefault: false,
      status: "verified",
    },
  ]);

  const [payoutHistory] = useState<PayoutHistory[]>([
    {
      id: "1",
      date: "Nov 3, 2024",
      amount: 500.0,
      method: "Chase • ••••4532",
      status: "completed",
      transactionId: "TXN-202411031",
    },
    {
      id: "2",
      date: "Oct 28, 2024",
      amount: 750.5,
      method: "Chase • ••••4532",
      status: "completed",
      transactionId: "TXN-202410282",
    },
    {
      id: "3",
      date: "Oct 21, 2024",
      amount: 600.0,
      method: "PayPal • john@example.com",
      status: "completed",
      transactionId: "TXN-202410213",
    },
    {
      id: "4",
      date: "Oct 14, 2024",
      amount: 450.25,
      method: "Chase • ••••4532",
      status: "pending",
      transactionId: "TXN-202410144",
    },
  ]);

  const [showAddMethod, setShowAddMethod] = useState(false);
  const [pendingBalance] = useState(325.5);
  const [totalPaidOut] = useState(2300.75);

  const statusConfig = {
    verified: {
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-600/10 border-emerald-500/30",
    },
    pending: {
      icon: Clock,
      color: "text-yellow-400",
      bg: "bg-yellow-600/10 border-yellow-500/30",
    },
    failed: {
      icon: AlertCircle,
      color: "text-red-400",
      bg: "bg-red-600/10 border-red-500/30",
    },
  };

  const txStatusConfig = {
    completed: {
      color: "text-emerald-400",
      bg: "bg-emerald-600/10 border-emerald-500/30",
      label: "Completed",
    },
    pending: {
      color: "text-yellow-400",
      bg: "bg-yellow-600/10 border-yellow-500/30",
      label: "Pending",
    },
    failed: {
      color: "text-red-400",
      bg: "bg-red-600/10 border-red-500/30",
      label: "Failed",
    },
  };

  return (
    <DriverShell breadcrumb="Payouts & Cash">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Payouts</h1>

      {/* Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-700/20 border border-blue-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Pending Balance</p>
          <p className="text-3xl font-bold text-blue-300">
            ${pendingBalance.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Available for withdrawal</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-600/20 to-emerald-700/20 border border-emerald-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Total Paid Out</p>
          <p className="text-3xl font-bold text-emerald-300">
            ${totalPaidOut.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>

        <div className="bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Next Payout</p>
          <p className="text-3xl font-bold text-purple-300">Nov 10</p>
          <p className="text-xs text-gray-500 mt-2">
            Weekly payouts on Fridays
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payout Methods */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                <CreditCard size={24} className="text-[#7a1c44]" />
                Payout Methods
              </h2>
              <button
                onClick={() => setShowAddMethod(true)}
                className="bg-[#7a1c44] hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center gap-2"
              >
                <Plus size={18} />
                Add Method
              </button>
            </div>

            <div className="space-y-3">
              {payoutMethods.map((method) => {
                const StatusIcon = statusConfig[method.status].icon;
                return (
                  <div
                    key={method.id}
                    className={`p-4 rounded-lg border transition ${statusConfig[method.status].bg}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard size={20} className="text-[#7a1c44]" />
                        <div>
                          <p className="font-semibold text-slate-900">
                            {method.name}
                          </p>
                          <p className="text-sm text-gray-400">
                            {method.account}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {method.isDefault && (
                          <span className="text-xs bg-[#7a1c44] text-white px-3 py-1 rounded-full">
                            Default
                          </span>
                        )}
                        <StatusIcon
                          size={20}
                          className={statusConfig[method.status].color}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Method Form */}
          {showAddMethod && (
            <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                Add Payout Method
              </h3>
              <div className="space-y-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {["bank", "card", "wallet"].map((type) => (
                    <button
                      key={type}
                      className="p-3 border-2 border-slate-200 hover:border-[#7a1c44] rounded-lg text-slate-700 hover:text-[#7a1c44] transition capitalize font-medium"
                    >
                      {type} Account
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Account Holder Name"
                  className="w-full bg-white border border-slate-200 text-slate-900 px-4 py-3 rounded-lg focus:outline-none focus:border-[#7a1c44]"
                />
                <input
                  type="text"
                  placeholder="Account Number"
                  className="w-full bg-white border border-slate-200 text-slate-900 px-4 py-3 rounded-lg focus:outline-none focus:border-[#7a1c44]"
                />
                <div className="flex gap-3">
                  <button className="flex-1 bg-[#7a1c44] hover:bg-[#611435] text-white py-3 rounded-lg font-medium transition">
                    Add Method
                  </button>
                  <button
                    onClick={() => setShowAddMethod(false)}
                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 py-3 rounded-lg font-medium transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Payout History */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <Wallet size={24} className="text-emerald-400" />
              Payout History
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">
                      Method
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-400">
                      Amount
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-400">
                      Status
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-400">
                      Transaction ID
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payoutHistory.map((payout) => (
                    <tr
                      key={payout.id}
                      className="border-b border-slate-200 hover:bg-slate-100/20 transition"
                    >
                      <td className="py-3 px-4 text-sm text-gray-300">
                        {payout.date}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-300">
                        {payout.method}
                      </td>
                      <td className="py-3 px-4 text-sm text-white font-semibold">
                        ${payout.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${txStatusConfig[payout.status as keyof typeof txStatusConfig].color} ${txStatusConfig[payout.status as keyof typeof txStatusConfig].bg}`}
                        >
                          {
                            txStatusConfig[
                              payout.status as keyof typeof txStatusConfig
                            ].label
                          }
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400 text-right">
                        {payout.transactionId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Quick Payout */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Request Payout
            </h3>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Method
                </label>
                <select className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500">
                  <option>Chase • ••••4532</option>
                  <option>PayPal • john@example.com</option>
                </select>
              </div>
            </div>
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-medium transition">
              Request Payout
            </button>
          </div>

          {/* Payout Rules */}
          <div className="bg-[#7a1c44]/10 border border-blue-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle size={20} className="text-[#7a1c44]" />
              Payout Information
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Minimum payout: $25</p>
              <p>• Maximum per week: $5,000</p>
              <p>• Processing time: 2-3 business days</p>
              <p>• Fees: No fees for bank transfers</p>
              <p>• Payouts on: Fridays at 2 PM</p>
            </div>
          </div>

          {/* Verification Status */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Account Verification
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Bank Account</span>
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Identity</span>
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Address</span>
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}