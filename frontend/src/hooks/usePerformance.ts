'use client';

import { useEffect } from 'react';

interface PerformanceMetrics {
  FCP?: number; // First Contentful Paint
  LCP?: number; // Largest Contentful Paint
  FID?: number; // First Input Delay
  CLS?: number; // Cumulative Layout Shift
  TTFB?: number; // Time to First Byte
}

export function usePerformance() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const metrics: PerformanceMetrics = {};

    // Report performance metrics
    const reportMetric = (name: string, value: number) => {
      metrics[name as keyof PerformanceMetrics] = value;
      
      // Log in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${name}:`, Math.round(value), 'ms');
      }

      // Send to analytics in production
      if (process.env.NODE_ENV === 'production' && typeof (window as any).gtag !== 'undefined') {
        (window as any).gtag('event', 'web_vitals', {
          name,
          value: Math.round(value),
          event_category: 'Web Vitals',
        });
      }
    };

    // First Contentful Paint
    const paintObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          reportMetric('FCP', entry.startTime);
        }
      }
    });

    try {
      paintObserver.observe({ entryTypes: ['paint'] });
    } catch (e) {
      // Browser doesn't support this observer
    }

    // Largest Contentful Paint
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      reportMetric('LCP', lastEntry.startTime);
    });

    try {
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (e) {
      // Browser doesn't support this observer
    }

    // First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const fidEntry = entry as any;
        reportMetric('FID', fidEntry.processingStart - fidEntry.startTime);
      }
    });

    try {
      fidObserver.observe({ entryTypes: ['first-input'] });
    } catch (e) {
      // Browser doesn't support this observer
    }

    // Cumulative Layout Shift
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const clsEntry = entry as any;
        if (!clsEntry.hadRecentInput) {
          clsValue += clsEntry.value;
          reportMetric('CLS', clsValue);
        }
      }
    });

    try {
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    } catch (e) {
      // Browser doesn't support this observer
    }

    // Time to First Byte
    const navigationObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const navEntry = entry as PerformanceNavigationTiming;
        reportMetric('TTFB', navEntry.responseStart - navEntry.requestStart);
      }
    });

    try {
      navigationObserver.observe({ entryTypes: ['navigation'] });
    } catch (e) {
      // Browser doesn't support this observer
    }

    // Cleanup
    return () => {
      paintObserver.disconnect();
      lcpObserver.disconnect();
      fidObserver.disconnect();
      clsObserver.disconnect();
      navigationObserver.disconnect();
    };
  }, []);
}

// Network Information Hook
export function useNetworkStatus() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    if (!connection) return;

    const updateConnectionStatus = () => {
      const effectiveType = connection.effectiveType;
      const downlink = connection.downlink;
      const rtt = connection.rtt;
      const saveData = connection.saveData;

      if (process.env.NODE_ENV === 'development') {
        console.log('[Network]', {
          type: effectiveType,
          downlink: `${downlink}Mbps`,
          rtt: `${rtt}ms`,
          saveData
        });
      }

      // Warn about slow connections
      if (effectiveType === 'slow-2g' || effectiveType === '2g') {
        console.warn('[Network] Slow connection detected. Using optimized assets.');
      }
    };

    updateConnectionStatus();
    connection.addEventListener('change', updateConnectionStatus);

    return () => {
      connection.removeEventListener('change', updateConnectionStatus);
    };
  }, []);
}
