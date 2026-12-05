import React, { useState, useEffect, useRef } from 'react';
import { getOptimizedImageUrl } from '../../utils/imageOptimizer';

interface ProgressiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  widthParam?: number;
  qualityParam?: number;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  rootMargin?: string;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = React.memo(({
  src,
  alt,
  widthParam = 1000,
  qualityParam = 80,
  className = '',
  containerClassName = '',
  priority = false,
  rootMargin = '300px 0px 300px 0px',
  ...props
}) => {
  const [isInView, setIsInView] = useState<boolean>(priority);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const optimizedSrc = getOptimizedImageUrl(src, widthParam, qualityParam);

  useEffect(() => {
    if (priority && !isInView) {
      setIsInView(true);
    }
  }, [priority, isInView]);

  // Reset load state cleanly when src changes and handle already-cached images
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
      setHasError(false);
    } else {
      setIsLoaded(false);
      setHasError(false);
    }
  }, [optimizedSrc]);

  useEffect(() => {
    if (priority || isInView) return;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsInView(true);
      return;
    }

    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(element);
          observer.disconnect();
        }
      },
      {
        rootMargin,
        threshold: 0.01,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [priority, isInView, rootMargin]);

  const hasCustomBg = /\bbg-/.test(containerClassName);
  const isLightBg = /bg-(white|\[#f|\[#e|stone-50|neutral-50|amber-50)/i.test(containerClassName);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${hasCustomBg ? '' : 'bg-neutral-950'} ${containerClassName}`}
      role="region"
      aria-label={alt}
    >
      {/* Lightweight Placeholder Background (no animated blur/shimmer thrashing) */}
      {(!isLoaded || !isInView) && !hasError && (
        <div
          className={`absolute inset-0 pointer-events-none z-0 ${
            isLightBg ? 'bg-[#f4efe4]' : 'bg-neutral-900/75'
          }`}
          aria-hidden="true"
        />
      )}

      {/* GPU-composited pure opacity reveal */}
      {isInView && (
        <img
          ref={imgRef}
          src={optimizedSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`transition-opacity duration-300 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          {...props}
        />
      )}

      {/* Accessible Error Fallback */}
      {hasError && (
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center text-xs p-4 text-center font-mono ${
            isLightBg ? 'bg-[#f4efe4] text-[#4a4237]' : 'bg-neutral-900 text-bone-muted'
          }`}
          role="img"
          aria-label={alt}
        >
          <span className="text-vampire-red mb-1 font-bold">✕</span>
          <span className="line-clamp-2">{alt}</span>
        </div>
      )}
    </div>
  );
});

ProgressiveImage.displayName = 'ProgressiveImage';

export default ProgressiveImage;
