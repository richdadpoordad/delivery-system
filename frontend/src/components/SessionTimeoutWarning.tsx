'use client';

import React, { useEffect, useState } from 'react';

interface SessionTimeoutWarningProps {
  lastActivity: number;
  timeoutDuration: number;
  onExtendSession: () => void;
  warningThreshold?: number; // Show warning X seconds before timeout
}

export function SessionTimeoutWarning({
  lastActivity,
  timeoutDuration,
  onExtendSession,
  warningThreshold = 30000, // Default: show warning 30 seconds before timeout
}: SessionTimeoutWarningProps) {
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const checkTimeout = () => {
      const now = Date.now();
      const timeSinceActivity = now - lastActivity;
      const remaining = timeoutDuration - timeSinceActivity;

      setTimeRemaining(remaining);

      // Show warning when time remaining is less than threshold
      if (remaining > 0 && remaining <= warningThreshold) {
        setShowWarning(true);
      } else {
        setShowWarning(false);
      }
    };

    // Check every second
    const interval = setInterval(checkTimeout, 1000);
    checkTimeout(); // Initial check

    return () => clearInterval(interval);
  }, [lastActivity, timeoutDuration, warningThreshold]);

  if (!showWarning || timeRemaining === null || timeRemaining <= 0) {
    return null;
  }

  const secondsRemaining = Math.ceil(timeRemaining / 1000);

  return (
    <div className="fixed bottom-4 right-4 z-[9999] animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl shadow-2xl p-4 max-w-sm">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-amber-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-amber-900 text-sm mb-1">
              Session Timeout Warning
            </h3>
            <p className="text-xs text-amber-800 mb-3">
              Your session will expire in <strong className="font-extrabold">{secondsRemaining}s</strong> due
              to inactivity.
            </p>
            <button
              onClick={() => {
                onExtendSession();
                setShowWarning(false);
              }}
              className="w-full px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
            >
              Stay Logged In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
