'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types';
import { authFetch } from '@/lib/fetch-wrapper';

interface SessionContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  checkSession: () => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  const router = useRouter();

  // Session timeout: 2 minutes of inactivity
  const SESSION_TIMEOUT = 2 * 60 * 1000; // 2 minutes in milliseconds

  // Check session and refresh token if needed
  const checkSession = useCallback(async () => {
    // Try to get user from localStorage first
    const localUser = localStorage.getItem('user');
    if (localUser) {
      try {
        const userData = JSON.parse(localUser);
        setUser(userData);
        sessionStorage.setItem('user_cache', localUser);
      } catch (e) {
        // Invalid user data - clear it
        localStorage.removeItem('user');
      }
    }

    // Set loading to false immediately for fast page load
    setIsLoading(false);

    // Try to verify with backend in background (non-blocking)
    try {
      const response = await authFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const userData = data.data || data.user;
        if (userData) {
          setUser(userData);
          sessionStorage.setItem('user_cache', JSON.stringify(userData));
          localStorage.setItem('user', JSON.stringify(userData));
        }
      } else {
        // Not authenticated - clear user
        setUser(null);
        sessionStorage.removeItem('user_cache');
        localStorage.removeItem('user');
      }
    } catch (error) {
      // Network error - keep existing user data if available
      console.log('[SessionContext] Backend not available, using local data');
    }
  }, []);

  // Refresh JWT token
  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await authFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const userData = data.data?.user || data.user;
        if (userData) {
          setUser(userData);
          sessionStorage.setItem('user_cache', JSON.stringify(userData));
          return true;
        }
      }
      
      // 401 is expected when no valid refresh token - completely silent
      setUser(null);
      sessionStorage.removeItem('user_cache');
      return false;
    } catch (error) {
      // Network errors - silent fail
      setUser(null);
      return false;
    }
  };

  // Logout function
  const logout = useCallback(async () => {
    try {
      // Call backend logout API
      await authFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      // Silent - logout should work even if backend is down
    } finally {
      // Clear all client-side data
      setUser(null);
      sessionStorage.removeItem('user_cache');
      sessionStorage.clear();
      localStorage.removeItem('user');
      localStorage.removeItem('user_role');
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      
      // Redirect to login
      router.push('/login');
    }
  }, [router]);

  // Update user data
  const updateUser = useCallback((userData: User) => {
    setUser(userData);
    // Update cache immediately
    sessionStorage.setItem('user_cache', JSON.stringify(userData));
  }, []);

  // Track user activity
  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // Initial session check
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const value: SessionContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    checkSession,
    logout,
    updateUser,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
