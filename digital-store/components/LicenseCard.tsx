'use client';

import React, { useEffect, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { BrandKey } from '@/lib/brands';

export interface LicenseItem {
  title: string;
  brand?: BrandKey;
}

interface LicenseCardProps {
  isAr: boolean;
  storeName: string;
  items: LicenseItem[];
  keyText: string;
}

const ROTATE_MS = 4200;

/**
 * Hero license card. Shows the products that are currently in stock and rotates through them.
 */
export default function LicenseCard({ isAr, storeName, items, keyText }: LicenseCardProps) {
  const [index, setIndex] = useState(0);
  const count = items.length;

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [count]);

  const current = items[count ? index % count : 0];
  const title = current?.title ?? '';

  return (
    <div className="license-float relative rounded-[24px] p-px bg-gradient-to-b from-[#E9C98B]/55 via-white/10 to-white/[0.03] shadow-[0_30px_80px_-30px_rgba(124,92,255,0.55)]">
      <div className="relative overflow-hidden rounded-[23px] bg-gradient-to-br from-[#161A2C] via-[#0C0E18] to-[#0A0C14] p-6">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative flex items-center justify-between text-[12px] font-semibold text-zinc-300">
          <span>{storeName}</span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {isAr ? 'تسليم فوري' : 'Instant delivery'}
          </span>
        </div>
        <div key={index} className="anim-fade-up relative mt-10 flex items-center justify-between gap-4">
          <span className="text-[17px] font-bold text-white truncate">{title}</span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] p-2">
            {current?.brand ? (
              <BrandLogo brand={current.brand} className="h-full w-full" />
            ) : (
              <span className="text-lg font-extrabold text-white/90">{title.charAt(0)}</span>
            )}
          </span>
        </div>
        <div className="relative mt-8 font-mono text-[15px] tracking-[0.18em] text-cyan-300/90" dir="ltr">
          {keyText}
        </div>
        {count > 1 && (
          <div className="relative mt-5 flex justify-center gap-1.5">
            {items.map((_, k) => (
              <span
                key={k}
                className={`h-1 rounded-full transition-all duration-500 ${k === index ? 'w-5 bg-[#E9C98B]' : 'w-1.5 bg-white/20'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
