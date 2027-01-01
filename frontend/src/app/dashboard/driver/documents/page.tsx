'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FileText, Upload, CheckCircle, XCircle, Clock, AlertCircle, Download, Eye } from 'lucide-react';

interface DriverDocument {
  id: string;
  name: string;
  type: string;
  status: string;
  uploadDate: string;
  expiryDate: string | null;
  fileSize: string | null;
  required: boolean;
  dataUrl?: string | null;
}

const documentTypeLabels: Record<string, string> = {
  license: 'Driver License',
  registration: 'Vehicle Registration',
  insurance: 'Vehicle Insurance',
  background: 'Background Check',
  photo: 'Profile Photo',
  inspection: 'Vehicle Inspection Certificate',
  other: 'Other Document',
};

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = localStorage.getItem('access_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } catch {}
  return headers;
}

function normalizeDoc(d: any): DriverDocument {
  return {
    id: String(d.id),
    name: d.name,
    type: d.type,
    status: d.status || 'pending',
    uploadDate: d.uploadDate ? new Date(d.uploadDate).toISOString().slice(0, 10) : '',
    expiryDate: d.expiryDate ? new Date(d.expiryDate).toISOString().slice(0, 10) : null,
    fileSize: d.fileSize || '—',
    required: Boolean(d.required),
    dataUrl: d.dataUrl || null,
  };
}

export default function DriverDocumentsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string | null>(null);
  const [uploadType, setUploadType] = useState('license');
  const [feedback, setFeedback] = useState('');
  const [documents, setDocuments] = useState<DriverDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await apiFetch('/api/driver/documents', { headers: authHeaders(), credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load documents');
      setDocuments((data.data || []).map(normalizeDoc));
    } catch (e: any) {
      setFeedback(e.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
    const t = setInterval(loadDocuments, 30000);
    return () => clearInterval(t);
  }, [loadDocuments]);

  const openFilePicker = (targetId: string | null) => {
    uploadTargetRef.current = targetId;
    fileInputRef.current?.click();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFeedback('');
    if (file.size > 5 * 1024 * 1024) {
      setFeedback('Document must be 5 MB or smaller.');
      return;
    }
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setFeedback('Accepted formats are PDF, JPG and PNG.');
      return;
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const target = uploadTargetRef.current;
      const payload = {
        status: 'pending',
        uploadDate: new Date().toISOString().slice(0, 10),
        fileSize: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        dataUrl,
      };
      const res = await fetch(
        target ? `/api/driver/documents/${target}` : '/api/driver/documents',
        {
          method: target ? 'PATCH' : 'POST',
          headers: authHeaders(),
          credentials: 'include',
          body: JSON.stringify(
            target
              ? payload
              : { ...payload, name: documentTypeLabels[uploadType] || 'Document', type: uploadType, required: false },
          ),
        },
      );
      if (!res.ok) throw new Error('Could not save document');
      setFeedback(target ? 'Document re-uploaded and submitted for review.' : 'Document uploaded and submitted for review.');
      await loadDocuments();
    } catch (e: any) {
      setFeedback(e.message || 'Upload failed');
    } finally {
      uploadTargetRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const openDocument = (doc: DriverDocument) => {
    if (!doc.dataUrl) {
      setFeedback('No file is attached to this record. Re-upload it to view the document.');
      return;
    }
    window.open(doc.dataUrl, '_blank', 'noopener,noreferrer');
  };

  const downloadDocument = (doc: DriverDocument) => {
    if (!doc.dataUrl) {
      setFeedback('No file is attached to this record. Re-upload it to download.');
      return;
    }
    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.download = doc.name.replace(/\s+/g, '-').toLowerCase();
    link.click();
  };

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
    <DriverShell breadcrumb="Documents">
      <div className="max-w-7xl mx-auto space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />

        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-700">
            {feedback}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Documents</h1>
          <p className="text-gray-600">Manage your verification documents</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{approvedCount}</div>
            <div className="text-gray-600 text-sm">Approved</div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{pendingCount}</div>
            <div className="text-gray-600 text-sm">Pending Review</div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                value={uploadType}
                onChange={(event) => setUploadType(event.target.value)}
                className="px-4 py-3 rounded-xl text-slate-900 font-semibold"
                aria-label="Document type"
              >
                {Object.entries(documentTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => openFilePicker(null)}
                className="bg-[#6675A5] text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center space-x-3"
              >
                <Upload className="w-6 h-6" />
                <span>Upload Document</span>
              </button>
            </div>
          </div>
        </div>

        {/* Documents List */}
        <div className="space-y-4">
          {loading && (
            <div className="bg-[#6675A5] rounded-2xl shadow-lg p-10 text-center text-sm text-gray-500">
              Loading documents…
            </div>
          )}
          {!loading && documents.length === 0 && (
            <div className="bg-[#6675A5] rounded-2xl shadow-lg p-10 text-center text-sm text-gray-500">
              No documents uploaded yet. Use the upload button above to add one.
            </div>
          )}
          {documents.map((doc) => {
            const expiryWarning = getExpiryWarning(doc.expiryDate);

            return (
              <div key={doc.id} className="bg-[#6675A5] rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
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
                    <button
                      type="button"
                      onClick={() => openDocument(doc)}
                      className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-all flex items-center space-x-2"
                    >
                      <Eye className="w-5 h-5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadDocument(doc)}
                      className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-all flex items-center space-x-2"
                    >
                      <Download className="w-5 h-5" />
                      <span>Download</span>
                    </button>
                    {(doc.status === 'expired' || doc.status === 'rejected') && (
                      <button
                        type="button"
                        onClick={() => openFilePicker(doc.id)}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
                      >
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
    </DriverShell>
  );
}
