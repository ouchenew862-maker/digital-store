import React from 'react';
import { StoreSettings } from '../lib/types';
import { buildContactUrl } from '../lib/store';

interface FooterProps {
  settings?: StoreSettings;
  lang?: 'en' | 'ar';
}

export default function Footer({ settings, lang = 'ar' }: FooterProps) {
  const isAr = lang === 'ar';
  const name = isAr ? (settings?.storeName || 'فندرا') : (settings?.storeNameEn || 'Vendra');
  const note = isAr ? settings?.footerNote : settings?.footerNoteEn;
  const email = settings?.supportEmail;
  const contactUrl = settings ? buildContactUrl(settings) : '';
  const showSupport = settings?.showFooterSupport ?? true;

  const platformLabel =
    settings?.contactButtonPlatform === 'telegram'
      ? isAr ? 'تلغرام' : 'Telegram'
      : settings?.contactButtonPlatform === 'instagram'
      ? isAr ? 'إنستغرام' : 'Instagram'
      : settings?.contactButtonPlatform === 'custom'
      ? isAr ? 'تواصل معنا' : 'Contact'
      : isAr ? 'واتساب' : 'WhatsApp';

  return (
    <footer className="w-full border-t border-white/[0.07] bg-[#06070B]/90 py-9 text-zinc-400 text-[12px]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p>
            © {new Date().getFullYear()} <span className="font-semibold text-white">{name}</span>.{' '}
            {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </p>
          {note && <p className="text-[11.5px] text-zinc-500">{note}</p>}
        </div>

        {showSupport && (
          <div className="flex items-center gap-5">
            {email && (
              <a
                href={`mailto:${email}`}
                className="hover:text-white transition-colors"
              >
                {email}
              </a>
            )}
            {contactUrl && (
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors font-semibold text-zinc-200"
              >
                {platformLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
