'use client';

import React from 'react';
import BrandLogo from '@/components/BrandLogo';
import { BRANDS, BrandKey } from '@/lib/brands';

const ORDER: BrandKey[] = ['canva', 'adobe', 'youtube', 'netflix', 'spotify', 'telegram', 'capcut'];

export default function BrandMarquee({ lang = 'ar' }: { lang?: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const items = [...ORDER, ...ORDER, ...ORDER, ...ORDER];

  return (
    <section className="brand-stage relative py-12 border-y border-white/[0.06] bg-white/[0.012]">
      <div className="flex items-center justify-center gap-4 mb-8 px-4">
        <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-[var(--gold)]/70" />
        <span className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[var(--gold)]/90 whitespace-nowrap">
          {isAr ? 'منصات نغطيها' : 'Platforms we cover'}
        </span>
        <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-[var(--gold)]/70" />
      </div>

      <div className="marquee-viewport">
        <div className="marquee-track items-center gap-7 px-4">
          {items.map((key, idx) => {
            const phase = (idx % ORDER.length) * 0.55;
            return (
              <div
                key={`${key}-${idx}`}
                title={BRANDS[key].name}
                className="brand-tile relative overflow-hidden h-16 w-36 shrink-0 rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] flex items-center justify-center transition-colors duration-500 hover:bg-white/[0.08]"
                style={{ animationDelay: `-${phase}s`, '--brand': BRANDS[key].hex } as React.CSSProperties}
              >
                <BrandLogo brand={key} className="h-9 w-auto" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
