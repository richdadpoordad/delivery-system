"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Car,
  Edit2,
  Save,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

interface DriverProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  joinedDate: string;
  rating: number;
  totalDeliveries: number;
  profilePhoto: string;
  vehicle: {
    type: string;
    model: string;
    plate: string;
    color: string;
  };
}

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<DriverProfile>({
    name: "James Johnson",
    email: "james@example.com",
    phone: "+1 (555) 987-6543",
    city: "New York, NY",
    joinedDate: "August 15, 2024",
    rating: 4.8,
    totalDeliveries: 156,
    profilePhoto: "👤",
    vehicle: {
      type: "Motorcycle",
      model: "2023 Honda CB500X",
      plate: "ABC-1234",
      color: "Red",
    },
  });

  const [editData, setEditData] = useState(profile);

  const handleSave = () => {
    setProfile(editData);
    setIsEditing(false);
  };

  return (
    <DriverShell breadcrumb="Profile">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Driver Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Header */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="text-6xl">{profile.profilePhoto}</div>
                <div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      className="text-2xl font-bold bg-slate-100 border border-slate-600 text-white px-4 py-2 rounded-lg w-full"
                    />
                  ) : (
                    <h2 className="text-xl font-bold text-slate-900">
                      {profile.name}
                    </h2>
                  )}
                  <p className="text-gray-400 mt-1">Driver ID: DRV-201408001</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Member since {profile.joinedDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                className="flex items-center gap-2 bg-[#7a1c44] hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                {isEditing ? (
                  <>
                    <Save size={18} />
                    Save
                  </>
                ) : (
                  <>
                    <Edit2 size={18} />
                    Edit
                  </>
                )}
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-100/30 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-400 mb-2">Rating</p>
                <p className="text-2xl font-bold text-yellow-400">
                  {profile.rating} ⭐
                </p>
              </div>
              <div className="bg-slate-100/30 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-400 mb-2">Deliveries</p>
                <p className="text-2xl font-bold text-blue-300">
                  {profile.totalDeliveries}
                </p>
              </div>
              <div className="bg-slate-100/30 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-400 mb-2">Response Time</p>
                <p className="text-2xl font-bold text-emerald-300">98%</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Contact Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                  <Mail size={16} />
                  Email
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={editData.email}
                    onChange={(e) =>
                      setEditData({ ...editData, email: e.target.value })
                    }
                    className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-300">{profile.email}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                  <Phone size={16} />
                  Phone
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) =>
                      setEditData({ ...editData, phone: e.target.value })
                    }
                    className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-300">{profile.phone}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                  <MapPin size={16} />
                  City
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.city}
                    onChange={(e) =>
                      setEditData({ ...editData, city: e.target.value })
                    }
                    className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-300">{profile.city}</p>
                )}
              </div>
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Car size={20} className="text-[#7a1c44]" />
              Vehicle Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Vehicle Type
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.vehicle.type}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        vehicle: { ...editData.vehicle, type: e.target.value },
                      })
                    }
                    className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-300">{profile.vehicle.type}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Model
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.vehicle.model}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        vehicle: { ...editData.vehicle, model: e.target.value },
                      })
                    }
                    className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-300">{profile.vehicle.model}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    License Plate
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.vehicle.plate}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          vehicle: {
                            ...editData.vehicle,
                            plate: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-gray-300">{profile.vehicle.plate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Color
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.vehicle.color}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          vehicle: {
                            ...editData.vehicle,
                            color: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-gray-300">{profile.vehicle.color}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Verification Status */}
          <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Verification Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Identity</span>
                <span className="text-emerald-400">✓</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Driver License</span>
                <span className="text-emerald-400">✓</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Vehicle Details</span>
                <span className="text-emerald-400">✓</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Background Check</span>
                <span className="text-emerald-400">✓</span>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Emergency Contact
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  placeholder="Contact name"
                  className="w-full bg-slate-100 border border-slate-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Relationship
                </label>
                <input
                  type="text"
                  placeholder="e.g., Spouse, Parent"
                  className="w-full bg-slate-100 border border-slate-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  placeholder="Contact phone"
                  className="w-full bg-slate-100 border border-slate-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Preferences
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span className="text-gray-300 text-sm">
                  Receive order notifications
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span className="text-gray-300 text-sm">
                  Receive promotional offers
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span className="text-gray-300 text-sm">
                  Allow location access
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}