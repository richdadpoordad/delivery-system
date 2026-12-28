'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [success, setSuccess] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailParam = searchParams?.get('email');
    if (emailParam) {
      const normalized = decodeURIComponent(emailParam).trim().toLowerCase();
      setEmail(normalized);
      localStorage.setItem('selected_email', normalized);
    } else {
      const saved = localStorage.getItem('selected_email');
      if (saved) setEmail(saved);
    }
  }, [searchParams]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit) && index === 5) {
      void handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = pasteData.split('');
    while (newOtp.length < 6) newOtp.push('');
    setOtp(newOtp);

    if (pasteData.length === 6) {
      void handleVerify(pasteData);
    }
  };

  const handleVerify = async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter the email address you registered with.');
      return;
    }

    if (code.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch('/api/auth/verify-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: normalizedEmail, otp: code }),
      });

      const raw = await response.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          response.status >= 500
            ? 'Server is waking up or temporarily unavailable. Please try again in a few seconds.'
            : 'Unexpected server response. Please try again.',
        );
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Verification failed');
      }

      const user = data.user || data.data?.user;
      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('auth_token', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('refresh_token', refreshToken);
      }
      localStorage.setItem('selected_email', normalizedEmail);
      localStorage.setItem('berry_last_activity', String(Date.now()));

      if (user) {
        sessionStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user_role', user.role?.toLowerCase() || 'pending');
      }

      setSuccess(true);

      const redirectTo: string = data.redirectTo || '/select-role';
      const needsEmailParam = !redirectTo.startsWith('/dashboard');
      const targetPath = needsEmailParam
        ? `${redirectTo}${redirectTo.includes('?') ? '&' : '?'}email=${encodeURIComponent(normalizedEmail)}`
        : redirectTo;
      setTimeout(() => {
        window.location.assign(targetPath);
      }, 700);
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter your registered email address first.');
      return;
    }

    setResending(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch('/api/auth/resend-registration-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const raw = await response.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error('Server returned an unexpected response. Please try again.');
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to resend code');
      }

      setNotice(data.message || 'A new 6-digit verification code was sent to your email.');
      setCountdown(data.resendAfterSeconds || 60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8fb] dark:bg-[#0b1220] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-3">
            <img loading="eager" decoding="async" src="/images/logo.png" alt="Berry Delivery logo" className="h-10 w-auto rounded-lg object-contain" />
            <span className="font-sans font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Berry <span className="text-[#0A5F99] dark:text-sky-300">Delivery</span>
            </span>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white px-6 py-7 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/15 border border-white/20 rounded-2xl mb-3">
              <Mail className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">Verify Your Email</h1>
            <p className="text-sm text-sky-100/90">
              Enter the 6-digit code sent to{' '}
              <span className="font-semibold text-white">{email || 'your email'}</span>
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {!searchParams?.get('email') && (
              <div className="mb-5">
                <label htmlFor="verify-email-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email Address
                </label>
                <input
                  id="verify-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                />
              </div>
            )}

            {/* OTP Input */}
            <div className="mb-6">
              <div className="flex justify-center gap-2 sm:gap-3 mb-4">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    aria-label={`Verification digit ${index + 1}`}
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    disabled={loading || success}
                    className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-2xl font-bold border-2 rounded-xl focus:outline-none transition-all dark:bg-slate-800 dark:text-white ${
                      success
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : error
                        ? 'border-rose-500 bg-rose-50'
                        : 'border-slate-300 dark:border-slate-700 focus:border-[#0A5F99] focus:ring-4 focus:ring-[#0A5F99]/15'
                    }`}
                  />
                ))}
              </div>

              {error && (
                <div role="alert" aria-live="polite" className="flex items-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-xl mb-4">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {notice && !error && (
                <div role="status" aria-live="polite" className="flex items-center gap-2 text-[#064E75] bg-sky-50 border border-sky-200 p-3 rounded-xl mb-4">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{notice}</span>
                </div>
              )}

              {success && (
                <div role="status" aria-live="polite" className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl mb-4">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">Email verified successfully! Redirecting...</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleVerify()}
              disabled={loading || success || otp.some((d) => !d)}
              className="w-full min-h-[44px] bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white py-3.5 rounded-xl font-semibold hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : success ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Verified!</span>
                </>
              ) : (
                <>
                  <span>Verify Email</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <div className="text-center mt-6">
              <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">Didn&apos;t receive the code?</p>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || countdown > 0}
                className="text-[#0A5F99] dark:text-sky-300 font-semibold hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resending ? 'Sending...' : countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
              </button>
            </div>

            <div className="text-center mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => router.push('/login')}
                className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium text-sm transition-colors"
              >
                ← Back to Login
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Need help? Contact{' '}
            <a href="mailto:support@berrydelivery.com" className="text-[#0A5F99] dark:text-sky-300 font-semibold hover:underline">
              support@berrydelivery.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f8fb] dark:bg-[#0b1220] flex items-center justify-center p-6">
          <div className="w-10 h-10 border-4 border-[#0A5F99] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
