'use client';

import { AuthProvider } from "@/context/AuthContext";
import { SessionProvider } from "@/context/SessionContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LoadingProvider } from "@/context/LoadingContext";
import GlobalLoader from "@/components/ui/GlobalLoader";
import TopProgressBar from "@/components/ui/TopProgressBar";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SessionProvider>
        <AuthProvider>
          <LoadingProvider>
            <TopProgressBar />
            <GlobalLoader />
            {children}
          </LoadingProvider>
        </AuthProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
