'use client';
import React from 'react';

interface LoadingSkeletonProps {
  type?: 'card' | 'table' | 'list' | 'grid' | 'chart' | 'full';
  count?: number;
}

export function LoadingSkeleton({ type = 'card', count = 3 }: LoadingSkeletonProps) {
  const skeletonItems = Array(count).fill(0);

  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {skeletonItems.map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-800 rounded-xl p-6 space-y-4 animate-pulse shadow-sm"
          >
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm animate-pulse">
        {/* Header */}
        <div className="bg-slate-100 dark:bg-slate-700 px-6 py-4 flex gap-4">
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded flex-1" />
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded flex-1" />
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded flex-1" />
        </div>
        {/* Rows */}
        {skeletonItems.map((_, i) => (
          <div key={i} className="border-t border-slate-200 dark:border-slate-700 px-6 py-4 flex gap-4">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {skeletonItems.map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-lg p-4 flex items-center gap-4 animate-pulse shadow-sm">
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
            </div>
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-16 flex-shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'grid') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {skeletonItems.map((_, i) => (
          <div key={i} className="aspect-square bg-white dark:bg-slate-800 rounded-xl p-4 animate-pulse shadow-sm">
            <div className="w-full h-2/3 bg-slate-200 dark:bg-slate-700 rounded-lg mb-3" />
            <div className="space-y-2">
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-6" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-12 flex-shrink-0" />
              <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Full page skeleton
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4" />
              <div className="space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded" />
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded mb-4" />
          <div className="space-y-3">
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Spinner component for async operations
export function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px]">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-spin" />
        <div className="absolute inset-1 bg-white dark:bg-slate-900 rounded-full" />
      </div>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{message}</p>
    </div>
  );
}
