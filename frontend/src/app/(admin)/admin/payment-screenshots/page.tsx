'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2, Image as ImageIcon, Calendar, User, DollarSign, AlertCircle } from 'lucide-react';

interface PaymentScreenshot {
  id: string;
  orderId: string;
  userId: string;
  screenshotUrl: string;
  paymentMethod: string;
  amount: number;
  isVerified: boolean;
  note?: string;
  createdAt: string;
  payment: {
    order: {
      id: string;
      customer: {
        id: string;
        fullName: string;
        phone: string;
        email?: string;
      };
      total: number;
      status: string;
    };
  };
}

export default function PaymentScreenshotsPage() {
  const [screenshots, setScreenshots] = useState<PaymentScreenshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchPendingScreenshots();
  }, []);

  const fetchPendingScreenshots = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/payments/admin/screenshots/pending', {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch pending screenshots');
      }

      const data = await response.json();
      setScreenshots(data.screenshots || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load screenshots');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (screenshotId: string, isVerified: boolean) => {
    if (!isVerified && !rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      setProcessing(screenshotId);
      setError(null);

      const response = await fetch(`/api/payments/admin/screenshots/${screenshotId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          isVerified,
          rejectionReason: isVerified ? undefined : rejectionReason
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Verification failed');
      }

      // Remove from list
      setScreenshots(prev => prev.filter(s => s.id !== screenshotId));
      setRejectionReason('');
      
      alert(isVerified ? 'Payment verified successfully!' : 'Payment rejected');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Payment Verification
        </h1>
        <p className="text-gray-600">
          Review and verify customer payment screenshots
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {screenshots.length === 0 ? (
        <div className="bg-[#6675A5] rounded-lg shadow-md p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            All Caught Up!
          </h2>
          <p className="text-gray-600">
            No pending payment screenshots to review at this time.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {screenshots.map((screenshot) => (
            <div
              key={screenshot.id}
              className="bg-[#6675A5] rounded-lg shadow-md border border-gray-200 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Screenshot Image */}
                  <div className="lg:w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Screenshot
                    </label>
                    <div
                      onClick={() => setSelectedImage(screenshot.screenshotUrl)}
                      className="relative group cursor-pointer"
                    >
                      <img loading="lazy" decoding="async"
                        src={screenshot.screenshotUrl}
                        alt="Payment screenshot"
                        className="w-full rounded-lg border-2 border-gray-300 group-hover:border-blue-500 transition-colors"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </div>

                  {/* Details and Actions */}
                  <div className="lg:w-1/2 space-y-4">
                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <User className="w-5 h-5 text-gray-600" />
                        Customer Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">Name:</span>
                          <span className="ml-2 font-medium">{screenshot.payment.order.customer.fullName}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Phone:</span>
                          <span className="ml-2 font-medium">{screenshot.payment.order.customer.phone}</span>
                        </div>
                        {screenshot.payment.order.customer.email && (
                          <div>
                            <span className="text-gray-600">Email:</span>
                            <span className="ml-2 font-medium">{screenshot.payment.order.customer.email}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Details */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-blue-600" />
                        Payment Details
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">Order ID:</span>
                          <span className="ml-2 font-mono text-xs">{screenshot.orderId.slice(0, 8)}...</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Amount:</span>
                          <span className="ml-2 font-bold text-blue-900">{screenshot.amount.toFixed(2)} ETB</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Method:</span>
                          <span className="ml-2 font-medium">{screenshot.paymentMethod}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <span className="text-gray-600">
                            {new Date(screenshot.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Note */}
                    {screenshot.note && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-yellow-900 mb-1">Customer Note:</p>
                        <p className="text-sm text-yellow-800">{screenshot.note}</p>
                      </div>
                    )}

                    {/* Rejection Reason Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rejection Reason (if rejecting)
                      </label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Enter reason for rejection..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleVerify(screenshot.id, true)}
                        disabled={processing === screenshot.id}
                        className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                      >
                        {processing === screenshot.id ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-5 h-5" />
                            Approve Payment
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleVerify(screenshot.id, false)}
                        disabled={processing === screenshot.id}
                        className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                      >
                        {processing === screenshot.id ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="w-5 h-5" />
                            Reject Payment
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
        >
          <div className="relative max-w-5xl max-h-screen">
            <img loading="lazy" decoding="async"
              src={selectedImage}
              alt="Payment screenshot fullscreen"
              className="max-w-full max-h-screen object-contain"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-[#6675A5] text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
