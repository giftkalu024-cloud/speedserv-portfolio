import { useEffect, useState } from 'react';

export type SmartImageVariant = 'portrait' | 'editorial' | 'showcase';

export interface ImageDimensions {
  width: number;
  height: number;
  orientation: 'portrait' | 'square' | 'landscape';
}

interface SmartImageProps {
  src: string;
  alt: string;
  variant?: SmartImageVariant;
  className?: string;
  backdropClassName?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  onDimensionsDetected?: (dims: ImageDimensions) => void;
}

export function SmartImage({
  src,
  alt,
  variant = 'editorial',
  className = '',
  backdropClassName = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  onDimensionsDetected,
}: SmartImageProps) {
  const [dims, setDims] = useState<ImageDimensions | null>(null);

  useEffect(() => {
    setDims(null);
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const width = img.naturalWidth || 1;
    const height = img.naturalHeight || 1;
    const ratio = width / height;
    const orientation: ImageDimensions['orientation'] =
      ratio < 0.9 ? 'portrait' : ratio > 1.12 ? 'landscape' : 'square';

    const next: ImageDimensions = { width, height, orientation };
    setDims(next);
    onDimensionsDetected?.(next);
  };

  const ratio = dims ? dims.width / Math.max(1, dims.height) : null;

  let fitClass = 'object-cover object-[50%_20%]';

  if (variant === 'portrait') {
    if (ratio !== null && ratio < 0.52) {
      // Very tall full-body photos fit cleanly without cropping head/feet
      fitClass = 'object-contain';
    } else {
      // Upper-center focal point keeps faces & eyes properly positioned across phone and laptop
      fitClass = 'object-cover object-[50%_18%]';
    }
  } else if (variant === 'editorial') {
    if (ratio !== null && (ratio < 0.72 || ratio > 2.2)) {
      fitClass = 'object-contain';
    } else {
      fitClass = 'object-cover object-[50%_22%]';
    }
  } else if (variant === 'showcase') {
    if (ratio !== null && ratio < 1.05) {
      // Mobile screenshots, social graphics, and vertical images render completely intact inside 16:10 cards
      fitClass = 'object-contain p-1.5 sm:p-2';
    } else {
      // Desktop website screenshots anchor to the top so navbar + hero show cleanly
      fitClass = 'object-cover object-top';
    }
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={handleLoad}
      className={`w-full h-full ${fitClass} ${backdropClassName} ${className}`.trim()}
    />
  );
}
