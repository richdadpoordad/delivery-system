'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import { Plus, MapPin, Edit2, Trash2, Phone, Clock } from 'lucide-react';

export default function LocationsPage() {
  const locations = [
    {
      id: '1',
      name: 'Main Branch',
      address: '123 Market St, Downtown',
      phone: '+1 (555) 123-4567',
      hours: '10 AM - 11 PM',
      isMain: true,
    },
    {
      id: '2',
      name: 'Branch 2',
      address: '456 Oak Ave, Residential Area',
      phone: '+1 (555) 987-6543',
      hours: '11 AM - 10 PM',
      isMain: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Store Locations</h1>
            <p className="text-gray-400">Manage your restaurant locations</p>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            <Plus size={18} />
            Add Location
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {locations.map((location) => (
            <div key={location.id} className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">{location.name}</h3>
                  {location.isMain && <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full mt-2">Main Branch</span>}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-gray-300">
                  <MapPin size={18} className="text-blue-400" />
                  <span>{location.address}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <Phone size={18} className="text-blue-400" />
                  <span>{location.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <Clock size={18} className="text-blue-400" />
                  <span>{location.hours}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition">
                  <Edit2 size={16} />
                  Edit
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 py-2 rounded-lg transition border border-red-600/30">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
