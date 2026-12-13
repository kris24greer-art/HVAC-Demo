import { useState } from 'react';
import { Flame } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'eager',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#1A1D20] text-[#F4F2EE] p-6 text-center ${className}`}
      >
        <Flame className="w-6 h-6 text-[#C44B27] mb-3" aria-hidden="true" />
        <p className="font-display text-sm font-semibold tracking-tight">
          {fallbackLabel || 'Cascade Thermal & Hearth'}
        </p>
        <p className="font-mono text-xs text-[#F4F2EE]/60 mt-1">
          Architectural Mechanical Photography
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
