'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';import CustomerSidebar from '@/components/dashboard/CustomerSidebar';import { useState } from 'react';
import { MapPin, Home, Briefcase, Plus, Edit, Trash2, Check, Star } from 'lucide-react';

interface Address {
  id: string;
  label: string;
  type: 'home' | 'work' | 'other';
  street: string;
  area: string;
  city: string;
  landmark?: string;
  phone: string;
  isDefault: boolean;
  coordinates: { lat: number; lng: number };
}

export default function AddressesPage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: '1',
      label: 'Home',
      type: 'home',
      street: 'Bole Road, Building 42, Apt 5B',
      area: 'Bole',
      city: 'Addis Ababa',
      landmark: 'Near Edna Mall',
      phone: '+251 911 234 567',
      isDefault: true,
      coordinates: { lat: 9.0054, lng: 38.7636 }
    },
    {
      id: '2',
      label: 'Office',
      type: 'work',
      street: 'CMC Road, 7th Floor, Office 705',
      area: 'Kazanchis',
      city: 'Addis Ababa',
      landmark: 'Above Commercial Bank',
      phone: '+251 911 234 567',
      isDefault: false,
      coordinates: { lat: 9.0320, lng: 38.7469 }
    },
    {
      id: '3',
      label: "Mom's Place",
      type: 'other',
      street: 'Sarbet, House No. 123',
      area: 'Sarbet',
      city: 'Addis Ababa',
      phone: '+251 911 345 678',
      isDefault: false,
      coordinates: { lat: 9.0192, lng: 38.7525 }
    }
  ]);

  const [formData, setFormData] = useState<Partial<Address>>({
    label: '',
    type: 'home',
    street: '',
    area: '',
    city: 'Addis Ababa',
    landmark: '',
    phone: '',
    isDefault: false
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = () => {
    if (!formData.label || !formData.street || !formData.area || !formData.phone) {
      alert('Please fill all required fields');
      return;
    }

    if (editingId) {
      // Update existing
      setAddresses(addresses.map(addr =>
        addr.id === editingId ? { ...addr, ...formData } as Address : addr
      ));
      setEditingId(null);
    } else {
      // Add new
      const newAddress: Address = {
        id: Date.now().toString(),
        ...formData,
        coordinates: { lat: 9.0054 + Math.random() * 0.1, lng: 38.7636 + Math.random() * 0.1 }
      } as Address;
      setAddresses([...addresses, newAddress]);
    }

    // Reset form
    setFormData({
      label: '',
      type: 'home',
      street: '',
      area: '',
      city: 'Addis Ababa',
      landmark: '',
      phone: '',
      isDefault: false
    });
    setShowAddForm(false);
  };

  const handleEdit = (address: Address) => {
    setFormData(address);
    setEditingId(address.id);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    if (addresses.find(a => a.id === id)?.isDefault) {
      alert('Cannot delete default address. Set another address as default first.');
      return;
    }
    if (confirm('Are you sure you want to delete this address?')) {
      setAddresses(addresses.filter(a => a.id !== id));
    }
  };

  const setAsDefault = (id: string) => {
    setAddresses(addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id
    })));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'home': return <Home className="w-5 h-5" />;
      case 'work': return <Briefcase className="w-5 h-5" />;
      default: return <MapPin className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'home': return 'from-blue-600 to-cyan-600';
      case 'work': return 'from-[#7a1c44] to-[#9d174d]';
      default: return 'from-green-600 to-emerald-600';
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                📍 My Addresses
              </h1>
              <p className="text-gray-600">Manage your delivery locations</p>
            </div>
            <button
              onClick={() => {
                setShowAddForm(true);
                setEditingId(null);
                setFormData({
                  label: '',
                  type: 'home',
                  street: '',
                  area: '',
                  city: 'Addis Ababa',
                  landmark: '',
                  phone: '',
                  isDefault: false
                });
              }}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              <Plus className="w-5 h-5" />
              Add New Address
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingId ? '✏️ Edit Address' : '➕ Add New Address'}
            </h2>

            <div className="space-y-4">
              {/* Label */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address Label *
                </label>
                <input
                  type="text"
                  value={formData.label}
                  onChange={(e) => handleInputChange('label', e.target.value)}
                  placeholder="e.g., Home, Office, Mom's Place"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address Type *
                </label>
                <div className="flex gap-3">
                  {['home', 'work', 'other'].map((type) => (
                    <button
                      key={type}
                      onClick={() => handleInputChange('type', type)}
                      className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                        formData.type === type
                          ? `bg-gradient-to-r ${getTypeColor(type)} text-white shadow-lg`
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {getTypeIcon(type)}
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Street */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Street Address *
                </label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => handleInputChange('street', e.target.value)}
                  placeholder="Building name, floor, apartment"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Area & City */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Area/Neighborhood *
                  </label>
                  <input
                    type="text"
                    value={formData.area}
                    onChange={(e) => handleInputChange('area', e.target.value)}
                    placeholder="e.g., Bole, Kazanchis"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Landmark */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={formData.landmark}
                  onChange={(e) => handleInputChange('landmark', e.target.value)}
                  placeholder="e.g., Near Edna Mall, Behind Friendship Hotel"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+251 911 234 567"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Default Checkbox */}
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <input
                  type="checkbox"
                  id="defaultAddress"
                  checked={formData.isDefault}
                  onChange={(e) => handleInputChange('isDefault', e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="defaultAddress" className="text-sm font-semibold text-gray-700">
                  Set as default delivery address
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  {editingId ? '💾 Update Address' : '➕ Add Address'}
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingId(null);
                  }}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Addresses List */}
        <div className="space-y-4">
          {addresses.length === 0 ? (
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
              <div className="text-6xl mb-4">📍</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Addresses Yet</h3>
              <p className="text-gray-600 mb-6">Add your first delivery address to get started</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Add Address
              </button>
            </div>
          ) : (
            addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border-2 transition-all hover:shadow-blue-200/50 ${
                  address.isDefault ? 'border-blue-500' : 'border-white/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4 flex-1">
                    {/* Icon */}
                    <div className={`p-4 bg-gradient-to-r ${getTypeColor(address.type)} rounded-2xl text-white`}>
                      {getTypeIcon(address.type)}
                    </div>

                    {/* Address Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-800">{address.label}</h3>
                        {address.isDefault && (
                          <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-semibold">
                            <Star className="w-3 h-3 fill-blue-600" />
                            Default
                          </span>
                        )}
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold capitalize">
                          {address.type}
                        </span>
                      </div>

                      <div className="space-y-1 text-gray-600">
                        <p className="font-medium text-gray-800">{address.street}</p>
                        <p>{address.area}, {address.city}</p>
                        {address.landmark && (
                          <p className="text-sm">
                            <MapPin className="w-3 h-3 inline mr-1" />
                            {address.landmark}
                          </p>
                        )}
                        <p className="text-sm">📞 {address.phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {!address.isDefault && (
                      <button
                        onClick={() => setAsDefault(address.id)}
                        className="p-3 hover:bg-blue-100 text-blue-600 rounded-xl transition-all"
                        title="Set as default"
                      >
                        <Star className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(address)}
                      className="p-3 hover:bg-gray-100 text-gray-600 rounded-xl transition-all"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="p-3 hover:bg-red-100 text-red-600 rounded-xl transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Map Placeholder */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-gray-800 mb-4">📍 Delivery Locations Map</h3>
          <div className="aspect-video bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-16 h-16 text-blue-600 mx-auto mb-3" />
              <p className="text-gray-600 font-semibold">Interactive Map Coming Soon</p>
              <p className="text-sm text-gray-500 mt-1">View all your addresses on a map</p>
            </div>
          </div>
        </div>
      </div>
    </main>
      </div>
    </div>
  );
}
