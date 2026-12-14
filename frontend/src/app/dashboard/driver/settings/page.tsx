'use client';

import { useState } from 'react';
import { Settings, Bell, Lock, Globe, Moon, Smartphone, Shield, CreditCard, LogOut, User, Mail, AlertCircle } from 'lucide-react';

export default function DriverSettingsPage() {
  const [settings, setSettings] = useState({
    // Notifications
    orderAlerts: true,
    messageAlerts: true,
    earningsAlerts: true,
    ratingAlerts: true,
    peakHoursAlerts: true,
    systemUpdates: true,
    marketing: false,
    
    // Privacy
    shareLocation: true,
    showOnlineStatus: true,
    profileVisibility: 'public',
    
    // App Settings
    language: 'en',
    darkMode: false,
    soundEffects: true,
    vibration: true,
    autoAccept: false,
    
    // Work Settings
    workRadius: '10',
    minOrderValue: '20',
    preferredVehicle: 'motorcycle'
  });

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your preferences and account settings</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <nav className="space-y-2">
                {[
                  { icon: Bell, label: 'Notifications', id: 'notifications' },
                  { icon: Shield, label: 'Privacy & Security', id: 'privacy' },
                  { icon: Smartphone, label: 'App Settings', id: 'app' },
                  { icon: User, label: 'Work Preferences', id: 'work' },
                  { icon: CreditCard, label: 'Payment Methods', id: 'payment' },
                  { icon: Globe, label: 'Language & Region', id: 'language' }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 transition-all group"
                    >
                      <Icon className="w-5 h-5 text-gray-600 group-hover:text-emerald-600" />
                      <span className="font-medium text-gray-900">{item.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Notifications */}
            <div id="notifications" className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-emerald-100 rounded-lg p-3">
                  <Bell className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
                  <p className="text-sm text-gray-600">Manage your notification preferences</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'orderAlerts', label: 'New Order Alerts', desc: 'Get notified about new delivery requests' },
                  { key: 'messageAlerts', label: 'Message Alerts', desc: 'Notifications for new messages' },
                  { key: 'earningsAlerts', label: 'Earnings Updates', desc: 'Updates about payouts and earnings' },
                  { key: 'ratingAlerts', label: 'Rating Notifications', desc: 'When customers rate your service' },
                  { key: 'peakHoursAlerts', label: 'Peak Hours Alerts', desc: 'High demand area notifications' },
                  { key: 'systemUpdates', label: 'System Updates', desc: 'App updates and maintenance notices' },
                  { key: 'marketing', label: 'Marketing & Promotions', desc: 'Special offers and news' }
                ].map((item) => (
                  <label key={item.key} className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer hover:shadow-md transition-all">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{item.label}</div>
                      <div className="text-sm text-gray-600 mt-1">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[item.key as keyof typeof settings] as boolean}
                      onChange={() => handleToggle(item.key)}
                      className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Privacy & Security */}
            <div id="privacy" className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-teal-100 rounded-lg p-3">
                  <Shield className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Privacy & Security</h2>
                  <p className="text-sm text-gray-600">Manage your privacy and security settings</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Share Live Location</div>
                    <div className="text-sm text-gray-600 mt-1">Allow customers to track delivery in real-time</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.shareLocation}
                    onChange={() => handleToggle('shareLocation')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>

                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Show Online Status</div>
                    <div className="text-sm text-gray-600 mt-1">Let others see when you are available</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showOnlineStatus}
                    onChange={() => handleToggle('showOnlineStatus')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>

                <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <div className="font-semibold text-gray-900 mb-3">Profile Visibility</div>
                  <select
                    value={settings.profileVisibility}
                    onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="public">Public - Visible to everyone</option>
                    <option value="customers">Customers Only - Only active customers</option>
                    <option value="private">Private - Hidden from public</option>
                  </select>
                </div>

                <button className="w-full p-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center space-x-2">
                  <Lock className="w-5 h-5" />
                  <span>Change Password</span>
                </button>
              </div>
            </div>

            {/* App Settings */}
            <div id="app" className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-cyan-100 rounded-lg p-3">
                  <Smartphone className="w-6 h-6 text-cyan-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">App Settings</h2>
                  <p className="text-sm text-gray-600">Customize your app experience</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 flex items-center space-x-2">
                      <Moon className="w-5 h-5" />
                      <span>Dark Mode</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Enable dark theme for the app</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.darkMode}
                    onChange={() => handleToggle('darkMode')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>

                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Sound Effects</div>
                    <div className="text-sm text-gray-600 mt-1">Play sounds for notifications</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEffects}
                    onChange={() => handleToggle('soundEffects')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>

                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Vibration</div>
                    <div className="text-sm text-gray-600 mt-1">Vibrate on notifications</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.vibration}
                    onChange={() => handleToggle('vibration')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>
              </div>
            </div>

            {/* Work Preferences */}
            <div id="work" className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-purple-100 rounded-lg p-3">
                  <User className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Work Preferences</h2>
                  <p className="text-sm text-gray-600">Customize your delivery preferences</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl cursor-pointer">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Auto-Accept Orders</div>
                    <div className="text-sm text-gray-600 mt-1">Automatically accept matching orders</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoAccept}
                    onChange={() => handleToggle('autoAccept')}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 ml-4"
                  />
                </label>

                <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <div className="font-semibold text-gray-900 mb-3">Work Radius (km)</div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={settings.workRadius}
                    onChange={(e) => setSettings({ ...settings, workRadius: e.target.value })}
                    className="w-full"
                  />
                  <div className="text-center mt-2 text-emerald-600 font-bold">{settings.workRadius} km</div>
                </div>

                <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <div className="font-semibold text-gray-900 mb-3">Minimum Order Value (ETB)</div>
                  <input
                    type="number"
                    value={settings.minOrderValue}
                    onChange={(e) => setSettings({ ...settings, minOrderValue: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>

                <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <div className="font-semibold text-gray-900 mb-3">Preferred Vehicle</div>
                  <select
                    value={settings.preferredVehicle}
                    onChange={(e) => setSettings({ ...settings, preferredVehicle: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="motorcycle">Motorcycle</option>
                    <option value="car">Car</option>
                    <option value="bicycle">Bicycle</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Language & Region */}
            <div id="language" className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-amber-100 rounded-lg p-3">
                  <Globe className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Language & Region</h2>
                  <p className="text-sm text-gray-600">Set your language and regional preferences</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                  <div className="font-semibold text-gray-900 mb-3">Language</div>
                  <select
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="en">English</option>
                    <option value="am">አማርኛ (Amharic)</option>
                    <option value="om">Oromifa</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
              <div className="flex items-start space-x-3 mb-6">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div>
                  <h2 className="text-xl font-bold text-red-900">Danger Zone</h2>
                  <p className="text-sm text-red-700">Irreversible and destructive actions</p>
                </div>
              </div>

              <div className="space-y-3">
                <button className="w-full p-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all">
                  Deactivate Account
                </button>
                <button className="w-full p-4 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all flex items-center justify-center space-x-2">
                  <LogOut className="w-5 h-5" />
                  <span>Delete Account Permanently</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
