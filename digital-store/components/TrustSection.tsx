import React from 'react';
import { ShieldCheck, Zap, RefreshCw, Headphones, ChevronDown } from 'lucide-react';
import type { FaqItem, WarrantyItem } from '@/lib/types';

const ICONS = [Zap, ShieldCheck, RefreshCw, Headphones];

interface TrustSectionProps {
  lang?: 'en' | 'ar';
  warranty: WarrantyItem[];
  faq: FaqItem[];
  showWarranty: boolean;
  showFaq: boolean;
}

export default function TrustSection({ lang = 'ar', warranty, faq, showWarranty, showFaq }: TrustSectionProps) {
  const isAr = lang === 'ar';
  const pick = (o: { ar: string; en: string }) => (isAr ? o.ar : o.en);

  return (
    <>
      {/* Warranty */}
      {showWarranty && warranty.length > 0 && (
      <section className="border-t border-white/[0.07] bg-white/[0.015]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-xl mb-10">
            <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[var(--gold)]/90">
              {isAr ? 'الضمان' : 'Warranty'}
            </p>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">
              {isAr ? 'ما تحصل عليه مع كل اشتراك' : 'What you get with every plan'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {warranty.map((point, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <div
                  key={i}
                  className="reveal-on-scroll spotlight-card p-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] hover:border-white/15 transition-colors duration-300"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 border border-white/10"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-[15px] font-semibold text-white">{pick(point.title)}</h3>
                  <p className="text-[13px] text-zinc-400 leading-relaxed mt-1.5">{pick(point.desc)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* FAQ */}
      {showFaq && faq.length > 0 && (
      <section className="border-t border-white/[0.07]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-10">
            <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[var(--gold)]/90">
              {isAr ? 'الأسئلة الشائعة' : 'FAQ'}
            </p>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">
              {isAr ? 'إجابات سريعة قبل أن تسأل' : 'Quick answers before you ask'}
            </h2>
          </div>

          <div className="space-y-3">
            {faq.map((item, i) => (
              <details
                key={i}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] open:bg-white/[0.045] open:border-white/15 transition-colors duration-300"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[14px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                  <span>{pick(item.q)}</span>
                  <ChevronDown className="w-4 h-4 shrink-0 text-zinc-400 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="px-5 pb-5 text-[13.5px] text-zinc-400 leading-relaxed">{pick(item.a)}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
