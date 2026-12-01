import React, { useState } from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  imgClassName?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  category = 'Object',
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-stone-100 ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-stone-100 via-zinc-100 to-stone-200 p-6 text-zinc-700 ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 240 180"
        fill="none"
        className="h-32 w-44 text-zinc-800 drop-shadow-sm"
        aria-hidden="true"
      >
        {/* Minimalist studio pedestal & machined object silhouette */}
        <rect x="34" y="132" width="172" height="16" rx="3" fill="#D4D4D8" />
        <rect x="44" y="122" width="152" height="12" rx="4" fill="#27272A" />
        <rect x="52" y="124" width="136" height="4" rx="2" fill="#3F3F46" />
        {/* Angled magnetic charging stand */}
        <path
          d="M148 122 L166 56 C167 52 171 50 175 51 L182 53 C186 54 188 58 187 62 L168 122 Z"
          fill="#52525B"
        />
        <circle cx="176" cy="57" r="24" fill="#18181B" stroke="#A1A1AA" strokeWidth="2.5" />
        <circle cx="176" cy="57" r="10" fill="none" stroke="#71717A" strokeWidth="1.5" />
        {/* Secondary tray watch puck */}
        <rect x="64" y="108" width="52" height="14" rx="7" fill="#3F3F46" />
        <circle cx="90" cy="108" r="14" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.5" />
      </svg>
      <span className="mt-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
        {category} · Studio Edition
      </span>
    </div>
  );
};
