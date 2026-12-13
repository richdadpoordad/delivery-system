"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface LoadingContextValue {
  isLoading: boolean;
  message?: string;
  startLoading: (message?: string) => void;
  stopLoading: () => void;
  withLoading: <T>(fn: () => Promise<T>, message?: string) => Promise<T>;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState({
    isLoading: false,
    message: "Loading...",
  });

  const startLoading = useCallback((message?: string) => {
    setState({ isLoading: true, message: message || "Loading..." });
  }, []);

  const stopLoading = useCallback(() => {
    setState({ isLoading: false, message: "" });
  }, []);

  const withLoading = useCallback(
    async <T,>(fn: () => Promise<T>, message?: string): Promise<T> => {
      startLoading(message);
      try {
        return await fn();
      } finally {
        stopLoading();
      }
    },
    [startLoading, stopLoading],
  );

  return (
    <LoadingContext.Provider
      value={{ ...state, startLoading, stopLoading, withLoading }}
    >
      {children}
    </LoadingContext.Provider>
  );
}

export function useLoading(): LoadingContextValue {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error("useLoading must be used within <LoadingProvider>");
  return ctx;
}
