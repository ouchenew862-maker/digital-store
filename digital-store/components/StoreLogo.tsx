import React from 'react';

interface StoreLogoProps {
  name?: string;
  nameEn?: string;
  tagline?: string;
  taglineEn?: string;
  logoImageUrl?: string;
  accentColor?: string;
  lang?: 'en' | 'ar';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function StoreLogo({
  name = 'فندرا',
  nameEn = 'Vendra',
  tagline = 'اشتراكات رقمية',
  taglineEn = 'Digital Goods',
  logoImageUrl = '',
  accentColor = '#7C5CFF',
  lang = 'ar',
  size = 'md',
  className = '',
}: StoreLogoProps) {
  const isAr = lang === 'ar';
  const displayName = isAr ? name : nameEn;
  const displayTagline = isAr ? tagline : taglineEn;
  const boxClass = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textClass = size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-xl' : 'text-[17px]';
  const safeAccent = !accentColor || accentColor.toUpperCase() === '#0A0A0B' ? '#7C5CFF' : accentColor;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
      {logoImageUrl ? (
        <img
          src={logoImageUrl}
          alt={displayName}
          className={`${boxClass} rounded-xl object-cover border border-white/15 transition-transform duration-300 group-hover:scale-105`}
        />
      ) : (
        <div
          className={`${boxClass} rounded-xl flex items-center justify-center shrink-0 border border-white/20 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105`}
          style={{
            background: `linear-gradient(135deg, ${safeAccent}, #22D3EE)`,
            boxShadow: `0 6px 20px -6px ${safeAccent}99`,
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] text-white">
            <path
              d="M5.5 6.5L12 18L18.5 6.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="7.5" r="1.7" fill="currentColor" />
          </svg>
        </div>
      )}

      <div className="flex flex-col leading-none">
        <span
          className={`${textClass} font-bold text-white ${
            isAr ? 'tracking-normal' : 'tracking-[-0.03em]'
          }`}
        >
          {displayName}
          {!logoImageUrl && !isAr && (
            <span className="font-normal" style={{ color: safeAccent }}>.</span>
          )}
        </span>
        {size !== 'sm' && displayTagline && (
          <span
            className={`text-[10px] font-medium text-zinc-400 mt-1 ${
              isAr ? '' : 'uppercase tracking-[0.1em]'
            }`}
          >
            {displayTagline}
          </span>
        )}
      </div>
    </div>
  );
}
