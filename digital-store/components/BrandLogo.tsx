import React from 'react';
import { BRANDS, BrandKey } from '@/lib/brands';

export default function BrandLogo({ brand, className = '' }: { brand: BrandKey; className?: string }) {
  const b = BRANDS[brand];
  if (b.img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={b.img.src} alt={b.name} className={`object-contain ${className}`} draggable={false} />;
  }
  if (b.path) {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-label={b.name} className={className}>
        <path d={b.path} fill={b.fill ?? b.hex} />
      </svg>
    );
  }
  return (
    <span
      role="img"
      aria-label={b.name}
      className={`inline-flex items-center justify-center font-extrabold tracking-[-0.02em] text-white ${className}`}
    >
      {b.wordmark}
    </span>
  );
}
