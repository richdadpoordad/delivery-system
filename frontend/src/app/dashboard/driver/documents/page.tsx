"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  FileText,
  AlertCircle,
  CheckCircle2,
  Upload,
  Calendar,
  Download,
} from "lucide-react";
import Link from "next/link";

interface Document {
  id: string;
  name: string;
  type: string;
  status: "verified" | "pending" | "expired" | "expiring_soon";
  expiryDate: string;
  uploadedDate: string;
  documentNumber: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "1",
      name: "Driver License",
      type: "License",
      status: "verified",
      expiryDate: "December 15, 2026",
      uploadedDate: "August 20, 2024",
      documentNumber: "DL-123456789",
    },
    {
      id: "2",
      name: "Vehicle Registration",
      type: "Registration",
      status: "verified",
      expiryDate: "March 10, 2025",
      uploadedDate: "August 22, 2024",
      documentNumber: "VR-987654321",
    },
    {
      id: "3",
      name: "Insurance Certificate",
      type: "Insurance",
      status: "expiring_soon",
      expiryDate: "November 20, 2024",
      uploadedDate: "August 21, 2024",
      documentNumber: "IC-456789123",
    },
    {
      id: "4",
      name: "Background Check",
      type: "Background Check",
      status: "verified",
      expiryDate: "August 20, 2025",
      uploadedDate: "August 20, 2024",
      documentNumber: "BC-654321987",
    },
    {
      id: "5",
      name: "Bank Statement",
      type: "Financial",
      status: "pending",
      expiryDate: "N/A",
      uploadedDate: "November 3, 2024",
      documentNumber: "BS-111222333",
    },
  ]);

  const [showUploadModal, setShowUploadModal] = useState(false);

  const statusConfig = {
    verified: {
      icon: CheckCircle2,
      color: "text-emerald-400 bg-emerald-600/10 border-emerald-500/30",
      label: "Verified",
    },
    pending: {
      icon: Calendar,
      color: "text-yellow-400 bg-yellow-600/10 border-yellow-500/30",
      label: "Pending Verification",
    },
    expired: {
      icon: AlertCircle,
      color: "text-red-400 bg-red-600/10 border-red-500/30",
      label: "Expired",
    },
    expiring_soon: {
      icon: AlertCircle,
      color: "text-orange-400 bg-orange-600/10 border-orange-500/30",
      label: "Expiring Soon",
    },
  };

  return (
    <DriverShell breadcrumb="Documents">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/driver"
          className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435]"
        >
          <ArrowLeft size={20} />
          Back
        </Link>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 bg-[#7a1c44] hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Upload size={18} />
          Upload Document
        </button>
      </div>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Documents</h1>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-white shadow-sm backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Upload Document
            </h2>

            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                Document Type
              </label>
              <select className="w-full bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500">
                <option>Select document type</option>
                <option>Driver License</option>
                <option>Vehicle Registration</option>
                <option>Insurance Certificate</option>
                <option>Background Check</option>
                <option>Bank Statement</option>
                <option>Other</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                Select File
              </label>
              <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition">
                <Upload size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-400 mb-1">
                  Drag and drop your file here
                </p>
                <p className="text-xs text-gray-500">or click to browse</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button className="flex-1 bg-[#7a1c44] hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition">
                Upload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert for Expiring/Expired Documents */}
      {documents.some(
        (d) => d.status === "expired" || d.status === "expiring_soon",
      ) && (
        <div className="bg-orange-600/10 border border-orange-500/30 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle size={24} className="text-orange-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-slate-900">Action Required</p>
            <p className="text-sm text-gray-300 mt-1">
              {documents.filter((d) => d.status === "expiring_soon").length > 0
                ? `${documents.filter((d) => d.status === "expiring_soon").length} document(s) expiring soon. Please renew them.`
                : ""}
              {documents.filter((d) => d.status === "expired").length > 0
                ? `${documents.filter((d) => d.status === "expired").length} document(s) have expired. Please upload new ones immediately.`
                : ""}
            </p>
          </div>
        </div>
      )}

      {/* Documents List */}
      <div className="space-y-4">
        {documents.map((doc) => {
          const config = statusConfig[doc.status as keyof typeof statusConfig];
          const StatusIcon = config.icon;

          return (
            <div
              key={doc.id}
              className={`rounded-lg border p-6 transition ${config.color}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <FileText size={32} className="text-[#7a1c44] flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {doc.name}
                      </h3>
                      <div className="flex items-center gap-1 text-sm font-semibold px-3 py-1 bg-black/20 rounded-full">
                        <StatusIcon size={14} />
                        {config.label}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs">Type</p>
                        <p className="text-gray-300">{doc.type}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Document Number</p>
                        <p className="text-gray-300">{doc.documentNumber}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Uploaded</p>
                        <p className="text-gray-300">{doc.uploadedDate}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Expires</p>
                        <p className="text-gray-300">{doc.expiryDate}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    className="p-2 bg-black/20 hover:bg-black/30 rounded-lg transition"
                    title="Download"
                  >
                    <Download size={18} />
                  </button>
                  {(doc.status === "expiring_soon" ||
                    doc.status === "expired" ||
                    doc.status === "pending") && (
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="px-4 py-2 bg-[#7a1c44] hover:bg-blue-700 text-white rounded-lg transition font-medium text-sm"
                    >
                      Update
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Document Guidelines */}
      <div className="mt-8 bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Document Guidelines
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
          <div>
            <p className="font-semibold text-slate-900 mb-2">Accepted Formats:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>PDF</li>
              <li>JPEG / JPG</li>
              <li>PNG</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900 mb-2">Requirements:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>File size max 5MB</li>
              <li>Clear and legible</li>
              <li>Full document visible</li>
            </ul>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}