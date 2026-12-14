'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  vehicleModel?: string;
}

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
  const router = useRouter();

  // Check session and refresh token if needed
  const checkSession = useCallback(async () => {
    // Use cached user data for instant loading
    const cachedUser = sessionStorage.getItem('user_cache');
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {
        // Invalid cache
      }
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const userData = data.data || data.user;
        setUser(userData);
        // Cache for fast subsequent loads
        sessionStorage.setItem('user_cache', JSON.stringify(userData));
      } else if (response.status === 401) {
        // 401 is expected when not logged in - try refresh silently
        const refreshed = await refreshToken();
        if (!refreshed && !cachedUser) {
          setUser(null);
        }
      } else {
        // Other errors (503, 500, etc.) - keep cached user if available
        if (!cachedUser) {
          setUser(null);
        }
      }
    } catch (error) {
      // Network error or backend not running - keep cached user, don't spam console
      if (!cachedUser) {
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh JWT token
  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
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
      
      // 401 is expected when no valid refresh token - don't log as error
      if (response.status !== 401) {
        console.warn('Token refresh failed with status:', response.status);
      }
      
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
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Logout error:', error);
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

  // Initial session check
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Auto-refresh token every 20 minutes
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      refreshToken();
    }, 20 * 60 * 1000); // 20 minutes

    return () => clearInterval(interval);
  }, [user]);

  // Check session on page focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        checkSession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, checkSession]);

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
