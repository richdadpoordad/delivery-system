'use client';

import { AuthProvider } from "@/context/AuthContext";
import { SessionProvider } from "@/context/SessionContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LoadingProvider } from "@/context/LoadingContext";
import { WebSocketProvider } from "@/contexts/WebSocketContext";
import GlobalLoader from "@/components/ui/GlobalLoader";
import TopProgressBar from "@/components/ui/TopProgressBar";
import { useEffect, useState } from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Get auth token from cookie for WebSocket authentication
    const cookies = document.cookie.split(';');
    const authCookie = cookies.find(c => c.trim().startsWith('auth-token='));
    if (authCookie) {
      const tokenValue = authCookie.split('=')[1];
      setToken(tokenValue);
    }
  }, []);

  return (
    <ThemeProvider>
      <SessionProvider>
        <AuthProvider>
          <WebSocketProvider token={token}>
            <LoadingProvider>
              <TopProgressBar />
              <GlobalLoader />
              {children}
            </LoadingProvider>
          </WebSocketProvider>
        </AuthProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
