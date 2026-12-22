'use client';

import Image from 'next/image';
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
}

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  fill = false,
  sizes,
  quality = 75,
  placeholder = 'empty',
  blurDataURL,
}: OptimizedImageProps) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fallback image for errors
  const fallbackSrc = '/images/placeholder-food.png';

  // Low quality placeholder
  const lowQualityPlaceholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiNhYWEiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Mb2FkaW5nLi4uPC90ZXh0Pjwvc3ZnPg==';

  const handleLoadingComplete = () => {
    setLoading(false);
  };

  const handleError = () => {
    setError(true);
    setLoading(false);
  };

  const imageProps = {
    src: error ? fallbackSrc : src,
    alt,
    className: `${className} ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`,
    onLoadingComplete: handleLoadingComplete,
    onError: handleError,
    quality,
    priority,
    ...(fill ? { fill: true } : { width: width || 400, height: height || 300 }),
    ...(sizes && { sizes }),
    ...(placeholder === 'blur' && { placeholder: 'blur', blurDataURL: blurDataURL || lowQualityPlaceholder }),
  };

  return (
    <div className="relative overflow-hidden">
      {loading && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse" />
      )}
      <Image {...imageProps as any} alt={alt} />
    </div>
  );
}
