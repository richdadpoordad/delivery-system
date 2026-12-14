'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Car, Camera, Edit2, Save, X } from 'lucide-react';
import { useSession } from '@/context/SessionContext';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function DriverProfilePage() {
  const { user, isLoading, updateUser } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    joinDate: '',
    vehicleType: '',
    vehiclePlate: '',
    vehicleModel: '',
    emergencyContact: '',
    emergencyName: ''
  });

  // Load user data into profile
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A',
        vehicleType: user.vehicleType || 'Motorcycle',
        vehiclePlate: user.vehiclePlate || '',
        vehicleModel: user.vehicleModel || '',
        emergencyContact: '',
        emergencyName: ''
      });
    }
  }, [user]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  const stats = {
    totalDeliveries: 1248,
    rating: 4.9,
    yearsActive: 1,
    earnings: 45600
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/profile`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: profile.address,
          vehicleType: profile.vehicleType,
          vehiclePlate: profile.vehiclePlate,
          vehicleModel: profile.vehicleModel,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
            <p className="text-gray-600">Manage your personal information</p>
          </div>
          <button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
          >
            {isEditing ? (
              <>
                <Save className="w-5 h-5" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Edit2 className="w-5 h-5" />
                <span>Edit Profile</span>
              </>
            )}
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          {/* Cover */}
          <div className="h-32 bg-gradient-to-r from-emerald-600 to-teal-600 relative">
            {isEditing && (
              <button className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                <Camera className="w-5 h-5 text-white" />
              </button>
            )}
          </div>

          {/* Profile Info */}
          <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 mb-6">
              <div className="flex items-end space-x-6">
                <div className="relative">
                  <div className="w-32 h-32 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center text-white text-4xl font-bold">
                    JD
                  </div>
                  {isEditing && (
                    <button className="absolute bottom-2 right-2 p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-all">
                      <Camera className="w-5 h-5 text-emerald-600" />
                    </button>
                  )}
                </div>
                <div className="mb-4">
                  <h2 className="text-3xl font-bold text-gray-900 mb-1">{profile.name}</h2>
                  <p className="text-gray-600">Professional Driver</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mt-4 md:mt-0">
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-600">{stats.totalDeliveries}</div>
                  <div className="text-sm text-gray-600">Deliveries</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-teal-600">{stats.rating}</div>
                  <div className="text-sm text-gray-600">Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-cyan-600">{stats.yearsActive}</div>
                  <div className="text-sm text-gray-600">Year</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.earnings}+</div>
                  <div className="text-sm text-gray-600">ETB Earned</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Personal Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    {profile.name}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    {profile.email}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    {profile.phone}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Address
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                    {profile.address}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Member Since
                </label>
                <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-600">
                  {profile.joinDate}
                </div>
              </div>
            </div>
          </div>

          {/* Vehicle & Emergency */}
          <div className="space-y-8">
            {/* Vehicle Information */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Vehicle Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Car className="w-4 h-4 inline mr-2" />
                    Vehicle Type
                  </label>
                  {isEditing ? (
                    <select
                      value={profile.vehicleType}
                      onChange={(e) => setProfile({ ...profile, vehicleType: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option>Motorcycle</option>
                      <option>Car</option>
                      <option>Bicycle</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                      {profile.vehicleType}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle Model
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.vehicleModel}
                      onChange={(e) => setProfile({ ...profile, vehicleModel: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                      {profile.vehicleModel}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    License Plate
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.vehiclePlate}
                      onChange={(e) => setProfile({ ...profile, vehiclePlate: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl font-mono font-bold">
                      {profile.vehiclePlate}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Emergency Contact</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-2" />
                    Contact Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.emergencyName}
                      onChange={(e) => setProfile({ ...profile, emergencyName: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                      {profile.emergencyName}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-2" />
                    Contact Phone
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={profile.emergencyContact}
                      onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                      {profile.emergencyContact}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={() => setIsEditing(false)}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all flex items-center space-x-2"
            >
              <X className="w-5 h-5" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <Save className="w-5 h-5" />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
