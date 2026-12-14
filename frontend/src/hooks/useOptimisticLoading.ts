'use client';

import { useState, useEffect } from 'react';

export function useOptimisticLoading(delay: number = 100) {
  const [isLoading, setIsLoading] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Show content quickly
    const timer = setTimeout(() => {
      setIsLoading(false);
      setShowContent(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return { isLoading, showContent };
}

export function useFastTransition() {
  const [isPending, setIsPending] = useState(false);

  const startTransition = (callback: () => void) => {
    setIsPending(true);
    requestAnimationFrame(() => {
      callback();
      requestAnimationFrame(() => {
        setIsPending(false);
      });
    });
  };

  return { isPending, startTransition };
}
