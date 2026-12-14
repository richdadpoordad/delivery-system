'use client';

import { useState } from 'react';
import { FileText, Upload, CheckCircle, XCircle, Clock, AlertCircle, Download, Eye } from 'lucide-react';

export default function DriverDocumentsPage() {
  const documents = [
    {
      id: 1,
      name: 'Driver License',
      type: 'license',
      status: 'approved',
      uploadDate: '2024-01-15',
      expiryDate: '2026-01-15',
      fileSize: '2.4 MB',
      required: true
    },
    {
      id: 2,
      name: 'Vehicle Registration',
      type: 'registration',
      status: 'approved',
      uploadDate: '2024-01-15',
      expiryDate: '2025-06-30',
      fileSize: '1.8 MB',
      required: true
    },
    {
      id: 3,
      name: 'Vehicle Insurance',
      type: 'insurance',
      status: 'pending',
      uploadDate: '2024-11-02',
      expiryDate: '2025-11-02',
      fileSize: '3.1 MB',
      required: true
    },
    {
      id: 4,
      name: 'Background Check',
      type: 'background',
      status: 'approved',
      uploadDate: '2024-01-15',
      expiryDate: null,
      fileSize: '1.2 MB',
      required: true
    },
    {
      id: 5,
      name: 'Profile Photo',
      type: 'photo',
      status: 'approved',
      uploadDate: '2024-01-15',
      expiryDate: null,
      fileSize: '856 KB',
      required: true
    },
    {
      id: 6,
      name: 'Vehicle Inspection Certificate',
      type: 'inspection',
      status: 'expired',
      uploadDate: '2023-11-01',
      expiryDate: '2024-11-01',
      fileSize: '2.1 MB',
      required: true
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'expired':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5" />;
      case 'pending':
        return <Clock className="w-5 h-5" />;
      case 'rejected':
        return <XCircle className="w-5 h-5" />;
      case 'expired':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getExpiryWarning = (expiryDate: string | null) => {
    if (!expiryDate) return null;
    const daysUntilExpiry = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntilExpiry < 0) return { text: 'Expired', color: 'text-red-600' };
    if (daysUntilExpiry < 30) return { text: `Expires in ${daysUntilExpiry} days`, color: 'text-amber-600' };
    return null;
  };

  const approvedCount = documents.filter(d => d.status === 'approved').length;
  const pendingCount = documents.filter(d => d.status === 'pending').length;
  const expiredCount = documents.filter(d => d.status === 'expired').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Documents</h1>
          <p className="text-gray-600">Manage your verification documents</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{approvedCount}</div>
            <div className="text-gray-600 text-sm">Approved</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{pendingCount}</div>
            <div className="text-gray-600 text-sm">Pending Review</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-red-100 rounded-lg p-3">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{expiredCount}</div>
            <div className="text-gray-600 text-sm">Expired</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 rounded-lg p-3">
                <FileText className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{documents.length}</div>
            <div className="text-emerald-100 text-sm">Total Documents</div>
          </div>
        </div>

        {/* Upload New Document */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Need to upload a document?</h2>
              <p className="text-emerald-100">Keep your profile up to date with the latest documents</p>
            </div>
            <button className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all flex items-center space-x-3">
              <Upload className="w-6 h-6" />
              <span>Upload Document</span>
            </button>
          </div>
        </div>

        {/* Documents List */}
        <div className="space-y-4">
          {documents.map((doc) => {
            const expiryWarning = getExpiryWarning(doc.expiryDate);

            return (
              <div key={doc.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl p-4">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{doc.name}</h3>
                        {doc.required && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                            Required
                          </span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1 ${getStatusColor(doc.status)}`}>
                          {getStatusIcon(doc.status)}
                          <span>{doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}</span>
                        </span>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Uploaded:</span> {doc.uploadDate}
                        </div>
                        {doc.expiryDate && (
                          <div className={expiryWarning ? expiryWarning.color : ''}>
                            <span className="font-medium">Expires:</span> {doc.expiryDate}
                            {expiryWarning && <span className="ml-2">({expiryWarning.text})</span>}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Size:</span> {doc.fileSize}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 lg:ml-6">
                    <button className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-all flex items-center space-x-2">
                      <Eye className="w-5 h-5" />
                      <span>View</span>
                    </button>
                    <button className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-all flex items-center space-x-2">
                      <Download className="w-5 h-5" />
                      <span>Download</span>
                    </button>
                    {(doc.status === 'expired' || doc.status === 'rejected') && (
                      <button className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2">
                        <Upload className="w-5 h-5" />
                        <span>Re-upload</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Important Notes */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <div className="font-bold text-blue-900 mb-2">Document Requirements</div>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>• All documents must be clear, readable, and valid</li>
                <li>• Maximum file size: 5 MB per document</li>
                <li>• Accepted formats: PDF, JPG, PNG</li>
                <li>• Documents are typically reviewed within 24-48 hours</li>
                <li>• Update expired documents at least 30 days before expiry</li>
                <li>• Contact support if your document is rejected</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
