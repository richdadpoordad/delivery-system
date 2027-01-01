'use client';

import { useState } from 'react';
import { Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { PaymentMethod } from '@/types/enums';

interface ScreenshotUploadProps {
  orderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  onUploadSuccess: () => void;
}

export default function ScreenshotUpload({
  orderId,
  amount,
  paymentMethod,
  onUploadSuccess
}: ScreenshotUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string>('');
  const [note, setNote] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotUrl('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Failed to read image file'));
        };
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const uploadResponse = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ file: base64 })
      });

      const uploadData = await uploadResponse.json();
      if (!uploadResponse.ok) {
        throw new Error(uploadData.message || 'Failed to upload screenshot');
      }
      const uploadedUrl = uploadData?.data?.url;
      if (typeof uploadedUrl !== 'string' || !uploadedUrl) {
        throw new Error('Upload completed without returning an image URL');
      }
      setScreenshotUrl(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!screenshotUrl) {
      setError('Please upload a screenshot first');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const response = await fetch('/api/payments/screenshot/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          orderId,
          screenshotUrl,
          amount,
          paymentMethod,
          note
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'Failed to submit screenshot');
      }

      setUploadSuccess(true);
      setUploading(false);
      
      // Call success callback after 2 seconds
      setTimeout(() => {
        onUploadSuccess();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
      setUploading(false);
    }
  };

  if (uploadSuccess) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-green-900 mb-2">
          Payment Screenshot Uploaded!
        </h3>
        <p className="text-green-700 mb-4">
          Your payment proof has been submitted for verification. 
          An admin will review it shortly and confirm your order.
        </p>
        <div className="text-sm text-green-600">
          You'll receive a notification once your payment is verified.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5" />
        Upload Payment Screenshot
      </h3>

      <div className="space-y-4">
        <div className="bg-[#6675A5] rounded-lg p-4 border border-blue-100">
          <p className="text-sm text-gray-700 mb-2">
            <strong>Order:</strong> <span className="font-mono">{orderId}</span>
          </p>
          <p className="text-sm text-gray-700 mb-2">
            <strong>Payment Method:</strong> {paymentMethod}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Amount:</strong> {amount.toFixed(2)} ETB
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium mb-1">Important Instructions:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Take a clear screenshot of your successful payment</li>
                <li>Ensure transaction details are visible (amount, date, reference)</li>
                <li>Supported formats: JPG, PNG (max 5MB)</li>
                <li>An admin will verify your payment within 1-2 hours</li>
              </ul>
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Screenshot
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100
              disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Preview */}
        {screenshotUrl && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preview
            </label>
            <img loading="lazy" decoding="async"
              src={screenshotUrl}
              alt="Payment screenshot preview"
              className="w-full max-w-md rounded-lg border border-gray-300"
            />
          </div>
        )}

        {/* Optional Note */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Note (Optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any additional information about your payment..."
            disabled={uploading}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={uploading || !screenshotUrl}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {screenshotUrl ? 'Submitting...' : 'Uploading...'}
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              Submit Payment Proof
            </>
          )}
        </button>
      </div>
    </div>
  );
}
