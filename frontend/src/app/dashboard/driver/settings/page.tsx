"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  Settings,
  Bell,
  Lock,
  Eye,
  ToggleLeft,
  ToggleRight,
  LogOut,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    locationTracking: true,
    autoAccept: false,
    darkMode: true,
    twoFactorAuth: true,
    dataCollection: true,
  });

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);

  const handleToggle = (key: keyof typeof settings) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <DriverShell breadcrumb="Settings">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Settings size={32} className="text-[#7a1c44]" />
        Settings
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Notification Preferences */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <Bell size={24} className="text-[#7a1c44]" />
              Notification Preferences
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    Email Notifications
                  </p>
                  <p className="text-sm text-gray-400">
                    Receive notifications via email
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("emailNotifications")}
                  className="text-2xl"
                >
                  {settings.emailNotifications ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900">Push Notifications</p>
                  <p className="text-sm text-gray-400">
                    Get real-time delivery alerts
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("pushNotifications")}
                  className="text-2xl"
                >
                  {settings.pushNotifications ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900">SMS Notifications</p>
                  <p className="text-sm text-gray-400">
                    Critical updates via SMS
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("smsNotifications")}
                  className="text-2xl"
                >
                  {settings.smsNotifications ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* App Settings */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">
              App Settings
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Location Tracking</p>
                  <p className="text-sm text-gray-400">
                    Allow app to track your location
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("locationTracking")}
                  className="text-2xl"
                >
                  {settings.locationTracking ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900">Auto-Accept Orders</p>
                  <p className="text-sm text-gray-400">
                    Automatically accept eligible orders
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("autoAccept")}
                  className="text-2xl"
                >
                  {settings.autoAccept ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900">Dark Mode</p>
                  <p className="text-sm text-gray-400">
                    Use dark theme for the app
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("darkMode")}
                  className="text-2xl"
                >
                  {settings.darkMode ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-200">
                <div>
                  <p className="font-semibold text-slate-900">Data Collection</p>
                  <p className="text-sm text-gray-400">
                    Allow collection of usage data
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("dataCollection")}
                  className="text-2xl"
                >
                  {settings.dataCollection ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <Lock size={24} className="text-[#7a1c44]" />
              Security
            </h2>

            <div className="space-y-3">
              <button
                onClick={() => setShowChangePassword(true)}
                className="w-full text-left p-4 rounded-lg border border-slate-600 hover:border-blue-500 hover:bg-slate-100/30 transition"
              >
                <p className="font-semibold text-slate-900">Change Password</p>
                <p className="text-sm text-gray-400">
                  Update your password regularly
                </p>
              </button>

              <div className="flex items-center justify-between p-4 border border-slate-600 rounded-lg">
                <div>
                  <p className="font-semibold text-slate-900">
                    Two-Factor Authentication
                  </p>
                  <p className="text-sm text-gray-400">
                    Add extra security to your account
                  </p>
                </div>
                <button
                  onClick={() => handleToggle("twoFactorAuth")}
                  className="text-2xl"
                >
                  {settings.twoFactorAuth ? (
                    <ToggleRight className="text-blue-500" size={32} />
                  ) : (
                    <ToggleLeft className="text-gray-500" size={32} />
                  )}
                </button>
              </div>

              <button className="w-full text-left p-4 rounded-lg border border-slate-600 hover:border-yellow-500 hover:bg-yellow-600/10 transition">
                <p className="font-semibold text-slate-900">Active Sessions</p>
                <p className="text-sm text-gray-400">
                  Manage your active sessions
                </p>
              </button>
            </div>
          </div>

          {/* Change Password Modal */}
          {showChangePassword && (
            <div className="fixed inset-0 bg-white shadow-sm backdrop-blur flex items-center justify-center z-50 p-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg max-w-md w-full p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Change Password
                </h2>

                <div className="space-y-4 mb-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowChangePassword(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition"
                  >
                    Cancel
                  </button>
                  <button className="flex-1 bg-[#7a1c44] hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition">
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* About */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">About</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex items-center justify-between">
                <span>Version</span>
                <span className="font-semibold">1.0.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Last Updated</span>
                <span className="font-semibold">Nov 4, 2024</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Build</span>
                <span className="font-semibold">1004</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Help & Support
            </h3>
            <div className="space-y-2">
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100/30 text-gray-300 hover:text-white transition">
                Privacy Policy
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100/30 text-gray-300 hover:text-white transition">
                Terms of Service
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100/30 text-gray-300 hover:text-white transition">
                Contact Support
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100/30 text-gray-300 hover:text-white transition">
                FAQ
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button className="w-full flex items-center justify-center gap-2 bg-[#7a1c44] hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium">
              <LogOut size={18} />
              Logout
            </button>

            <button
              onClick={() => setShowDeleteAccount(true)}
              className="w-full flex items-center justify-center gap-2 bg-red-600/10 border border-red-500/30 hover:bg-red-600/20 text-red-400 py-3 rounded-lg transition font-medium"
            >
              <Trash2 size={18} />
              Delete Account
            </button>
          </div>

          {/* Delete Account Warning */}
          {showDeleteAccount && (
            <div className="fixed inset-0 bg-white shadow-sm backdrop-blur flex items-center justify-center z-50 p-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg max-w-md w-full p-6">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle
                    size={24}
                    className="text-red-400 flex-shrink-0"
                  />
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Delete Account
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                      This action is permanent and cannot be undone
                    </p>
                  </div>
                </div>

                <p className="text-gray-300 mb-4">
                  Are you sure you want to delete your account? All your data
                  will be permanently removed.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteAccount(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition"
                  >
                    Cancel
                  </button>
                  <button className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-medium transition">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DriverShell>
  );
}