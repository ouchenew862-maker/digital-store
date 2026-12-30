'use client';

import React from 'react';
import { StoreSettings } from '../lib/types';
import { buildContactUrl } from '../lib/store';
import { MessageCircle, Send, ExternalLink } from 'lucide-react';

function InstagramGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

interface FloatingContactButtonProps {
  settings: StoreSettings;
  lang?: 'en' | 'ar';
}

export default function FloatingContactButton({
  settings,
  lang = 'ar',
}: FloatingContactButtonProps) {
  if (!settings.showContactButton) return null;

  const isAr = lang === 'ar';
  const url = buildContactUrl(settings);
  const platform = settings.contactButtonPlatform || 'whatsapp';
  const label = isAr
    ? settings.contactButtonLabelAr || 'تواصل معنا'
    : settings.contactButtonLabelEn || 'Contact us';

  const styleByPlatform: Record<string, { bg: string; pulse: string; shadow: string }> = {
    whatsapp: {
      bg: 'from-emerald-500 to-green-600',
      pulse: 'bg-emerald-500',
      shadow: 'shadow-[0_14px_34px_-8px_rgba(16,185,129,0.65)]',
    },
    telegram: {
      bg: 'from-sky-400 to-blue-600',
      pulse: 'bg-sky-400',
      shadow: 'shadow-[0_14px_34px_-8px_rgba(56,189,248,0.65)]',
    },
    instagram: {
      bg: 'from-pink-500 via-rose-500 to-amber-500',
      pulse: 'bg-pink-500',
      shadow: 'shadow-[0_14px_34px_-8px_rgba(244,63,94,0.6)]',
    },
    custom: {
      bg: 'from-[#7C5CFF] to-cyan-500',
      pulse: 'bg-[#7C5CFF]',
      shadow: 'shadow-[0_14px_34px_-8px_rgba(124,92,255,0.65)]',
    },
  };

  const styles = styleByPlatform[platform] || styleByPlatform.whatsapp;

  const renderIcon = () => {
    if (platform === 'telegram') return <Send className="w-5 h-5 text-white -translate-x-[1px]" />;
    if (platform === 'instagram') return <InstagramGlyph className="w-5 h-5 text-white" />;
    if (platform === 'custom') return <ExternalLink className="w-5 h-5 text-white" />;
    return <MessageCircle className="w-5 h-5 text-white fill-white/15" />;
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed right-5 bottom-6 z-40 group flex items-center gap-2.5 flex-row-reverse focus:outline-none"
    >
      {/* Button circle pinned explicitly on the RIGHT */}
      <div className="relative flex items-center justify-center">
        <span className={`contact-pulse absolute inset-0 rounded-full ${styles.pulse} pointer-events-none`} />
        <div
          className={`relative w-14 h-14 rounded-full bg-gradient-to-br ${styles.bg} ${styles.shadow} border border-white/20 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 active:scale-95`}
        >
          {renderIcon()}
        </div>
      </div>

      {/* Expandable hover label */}
      <span className="px-3.5 py-2 rounded-full bg-[#111320]/95 backdrop-blur-md border border-white/12 text-white text-[12.5px] font-semibold shadow-xl whitespace-nowrap opacity-0 translate-x-2 pointer-events-none transition-all duration-250 group-hover:opacity-100 group-hover:translate-x-0">
        {label}
      </span>
    </a>
  );
}
