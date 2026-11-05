'use client';

import React, { useState } from 'react';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Address {
  id: string;
  label: string;
  street: string;
  subcity: string;
  landmark: string;
  isDefault: boolean;
  icon: string;
}

const mockAddresses: Address[] = [
  {
    id: '1',
    label: 'Home',
    street: 'Bole Medhanialem, House 42',
    subcity: 'Bole Sub-City',
    landmark: 'Next to Edna Mall',
    isDefault: true,
    icon: '🏠',
  },
  {
    id: '2',
    label: 'Work',
    street: 'Addis Plaza Building, 5th Floor',
    subcity: 'Addis Ketema Sub-City',
    landmark: 'Near Piazza',
    isDefault: false,
    icon: '🏢',
  },
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState(mockAddresses);
  const [showAddNew, setShowAddNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState({
    label: '',
    street: '',
    subcity: '',
    landmark: '',
  });

  const handleAddAddress = () => {
    if (newAddress.label && newAddress.street) {
      const address: Address = {
        id: Date.now().toString(),
        ...newAddress,
        isDefault: addresses.length === 0,
        icon: newAddress.label === 'Home' ? '🏠' : newAddress.label === 'Work' ? '🏢' : '📍',
      };
      setAddresses([...addresses, address]);
      setNewAddress({ label: '', street: '', subcity: '', landmark: '' });
      setShowAddNew(false);
    }
  };

  const setDefaultAddress = (id: string) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      }))
    );
  };

  const deleteAddress = (id: string) => {
    setAddresses(addresses.filter((addr) => addr.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Saved Addresses</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{addresses.length} address(es)</p>
            </div>
            <button
              onClick={() => setShowAddNew(!showAddNew)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
            >
              + Add New
            </button>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          {/* Add New Address Form */}
          {showAddNew && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Add New Address</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Label (e.g., Home, Work, Friend's House)"
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Sub-City / District"
                    value={newAddress.subcity}
                    onChange={(e) => setNewAddress({ ...newAddress, subcity: e.target.value })}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Landmark (e.g., Near Edna Mall)"
                    value={newAddress.landmark}
                    onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                {/* Map button */}
                <button className="w-full px-4 py-2 border-2 border-emerald-600 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors">
                  📍 Pick Location on Map
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={handleAddAddress}
                    className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                  >
                    Save Address
                  </button>
                  <button
                    onClick={() => {
                      setShowAddNew(false);
                      setNewAddress({ label: '', street: '', subcity: '', landmark: '' });
                    }}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Addresses List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`rounded-2xl p-6 border-2 transition-all ${
                  address.isDefault
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{address.icon}</span>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{address.label}</h3>
                      {address.isDefault && (
                        <span className="inline-block mt-1 px-2 py-1 bg-emerald-500 text-white text-xs font-bold rounded">
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400">
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteAddress(address.id)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p>📍 {address.street}</p>
                  <p>{address.subcity}</p>
                  {address.landmark && <p>🏷️ {address.landmark}</p>}
                </div>

                {!address.isDefault && (
                  <button
                    onClick={() => setDefaultAddress(address.id)}
                    className="mt-4 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm"
                  >
                    Set as Default
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white">
            <h2 className="text-lg font-bold mb-2">📍 Use Current Location</h2>
            <p className="text-sm opacity-90 mb-4">Enable location access to quickly set your current location</p>
            <button className="px-4 py-2 bg-white text-blue-600 font-bold rounded-lg hover:bg-opacity-90 transition-all">
              Enable Location
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
