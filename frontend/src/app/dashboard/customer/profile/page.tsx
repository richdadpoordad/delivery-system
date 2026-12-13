'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';import CustomerSidebar from '@/components/dashboard/CustomerSidebar';import { useState } from 'react';
import { User, Mail, Phone, Camera, Lock, Save, Edit2, Calendar, MapPin } from 'lucide-react';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [profileImage, setProfileImage] = useState('https://ui-avatars.com/api/?name=Abebe+Kebede&size=200&background=5533e8&color=fff');

  const [profileData, setProfileData] = useState({
    firstName: 'Abebe',
    lastName: 'Kebede',
    email: 'abebe.kebede@email.com',
    phone: '+251 911 234 567',
    dateOfBirth: '1995-06-15',
    gender: 'male',
    city: 'Addis Ababa',
    area: 'Bole'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [stats] = useState({
    totalOrders: 47,
    memberSince: '2024-03-15',
    rewardPoints: 850,
    favoriteVendors: 12
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In production, upload to Cloudinary
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    // Validate and save
    console.log('Saving profile:', profileData);
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      alert('Password must be at least 8 characters long!');
      return;
    }
    console.log('Changing password');
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setShowPasswordForm(false);
    alert('Password changed successfully!');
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
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#7a1c44] to-[#9d174d] bg-clip-text text-transparent mb-2">
                👤 My Profile
              </h1>
              <p className="text-gray-600">Manage your personal information</p>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                isEditing
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white hover:shadow-lg'
              }`}
            >
              {isEditing ? (
                <>Cancel</>
              ) : (
                <>
                  <Edit2 className="w-5 h-5" />
                  Edit Profile
                </>
              )}
            </button>
          </div>
        </div>

        {/* Profile Picture Section */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Profile Image */}
            <div className="relative">
              <img
                src={profileImage}
                alt="Profile"
                className="w-40 h-40 rounded-full object-cover border-4 border-indigo-500 shadow-xl"
              />
              {isEditing && (
                <label className="absolute bottom-0 right-0 p-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-full cursor-pointer hover:shadow-lg transition-all">
                  <Camera className="w-5 h-5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Stats */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-4 text-white text-center">
                <div className="text-3xl font-bold mb-1">{stats.totalOrders}</div>
                <div className="text-sm opacity-90">Total Orders</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-4 text-white text-center">
                <div className="text-3xl font-bold mb-1">{stats.rewardPoints}</div>
                <div className="text-sm opacity-90">Reward Points</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white text-center">
                <div className="text-3xl font-bold mb-1">{stats.favoriteVendors}</div>
                <div className="text-sm opacity-90">Favorites</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-4 text-white text-center">
                <div className="text-3xl font-bold mb-1">
                  {Math.floor((Date.now() - new Date(stats.memberSince).getTime()) / (1000 * 60 * 60 * 24 * 30))}
                </div>
                <div className="text-sm opacity-90">Months</div>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Personal Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                First Name *
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={profileData.firstName}
                  onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${
                    isEditing
                      ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Last Name *
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${
                    isEditing
                      ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={profileData.email}
                  disabled
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-100 bg-gray-50 rounded-xl cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${
                    isEditing
                      ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date of Birth
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${
                    isEditing
                      ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Gender
              </label>
              <select
                value={profileData.gender}
                onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                disabled={!isEditing}
                className={`w-full px-4 py-3 border-2 rounded-xl transition-all ${
                  isEditing
                    ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                    : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                }`}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City
              </label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={profileData.city}
                  onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${
                    isEditing
                      ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Area/Neighborhood
              </label>
              <input
                type="text"
                value={profileData.area}
                onChange={(e) => setProfileData({ ...profileData, area: e.target.value })}
                disabled={!isEditing}
                className={`w-full px-4 py-3 border-2 rounded-xl transition-all ${
                  isEditing
                    ? 'border-gray-200 focus:border-indigo-500 focus:outline-none'
                    : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                }`}
              />
            </div>
          </div>

          {isEditing && (
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSaveProfile}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Account Security */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🔒 Account Security</h2>

          {!showPasswordForm ? (
            <div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-100 rounded-xl">
                    <Lock className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">Password</div>
                    <div className="text-sm text-gray-600">Last changed 2 months ago</div>
                  </div>
                </div>
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                >
                  Change Password
                </button>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">✅</div>
                  <div>
                    <div className="font-semibold text-green-900 mb-1">Your account is secure</div>
                    <div className="text-sm text-green-700">
                      Two-factor authentication is enabled. Last login: Today at 10:30 AM from Addis Ababa
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Current Password *
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  New Password *
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  placeholder="Enter new password (min 8 characters)"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleChangePassword}
                  className="flex-1 py-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  🔒 Change Password
                </button>
                <button
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Member Since */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl shadow-2xl p-8 text-white text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold mb-2">Member Since</h3>
          <p className="text-3xl font-bold mb-1">
            {new Date(stats.memberSince).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </p>
          <p className="opacity-90">Thank you for being with Berry Delivery!</p>
        </div>
      </div>
    </main>
      </div>
    </div>
  );
}
