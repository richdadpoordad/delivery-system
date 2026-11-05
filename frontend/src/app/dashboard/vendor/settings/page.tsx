'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import { Settings, Lock, Bell, LogOut, Trash2, Save } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400 mb-8">Manage your store preferences</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Store Information */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Store Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Store Name</label>
                  <input
                    type="text"
                    defaultValue="Tasty Bites Restaurant"
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Description</label>
                  <textarea
                    defaultValue="Welcome to Tasty Bites - Your favorite food destination"
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500 h-20 resize-none"
                  ></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Phone</label>
                    <input
                      type="tel"
                      defaultValue="+1 (555) 123-4567"
                      className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Email</label>
                    <input
                      type="email"
                      defaultValue="store@tastybites.com"
                      className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Business Hours */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Business Hours</h2>
              <div className="space-y-3">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <div key={day} className="flex items-center gap-4">
                    <span className="w-24 text-white text-sm font-medium">{day}</span>
                    <input type="time" defaultValue="10:00" className="bg-slate-700 border border-slate-600 text-white px-3 py-1 rounded-lg text-sm" />
                    <span className="text-gray-400">-</span>
                    <input type="time" defaultValue="23:00" className="bg-slate-700 border border-slate-600 text-white px-3 py-1 rounded-lg text-sm" />
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Bell size={20} />
                Notification Settings
              </h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-white">Order notifications</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-white">Low stock alerts</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-white">Customer reviews</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-white">Payment notifications</span>
                </label>
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={() => {
                setIsSaving(true);
                setTimeout(() => setIsSaving(false), 1000);
              }}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium"
            >
              <Save size={20} />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Account Security */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Lock size={20} />
                Security
              </h3>
              <button className="w-full text-left p-3 rounded-lg hover:bg-slate-700/30 transition text-white font-medium mb-2">
                Change Password
              </button>
              <button className="w-full text-left p-3 rounded-lg hover:bg-slate-700/30 transition text-white font-medium">
                Two-Factor Auth
              </button>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-600/10 border border-red-500/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Danger Zone</h3>
              <button className="w-full flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 py-2 rounded-lg transition border border-red-600/30 font-medium mb-2">
                <LogOut size={18} />
                Logout
              </button>
              <button className="w-full flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 py-2 rounded-lg transition border border-red-600/30 font-medium">
                <Trash2 size={18} />
                Delete Store
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
