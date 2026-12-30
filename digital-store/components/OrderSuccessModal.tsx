'use client';

import React, { useState } from 'react';
import { Order } from '../lib/types';
import { CheckCircle2, Copy, Check, ExternalLink, X } from 'lucide-react';
import Link from 'next/link';

interface OrderSuccessModalProps {
  order: Order | null;
  currency?: string;
  lang?: 'en' | 'ar';
  onClose: () => void;
}

export default function OrderSuccessModal({
  order,
  currency = '$',
  lang = 'ar',
  onClose,
}: OrderSuccessModalProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  if (!order) return null;
  const isAr = lang === 'ar';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#0E101B] border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 ${isAr ? 'left-4' : 'right-4'} p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08]`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-3 anim-pop">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-[-0.02em]">
            {isAr ? 'تم تأكيد الطلب' : 'Order confirmed'}
          </h2>
          <p className="text-[12px] text-zinc-400 mt-1 tabular-nums">
            {order.orderNumber} · {currency}{order.totalAmount.toFixed(2)}
          </p>
        </div>

        <div className="space-y-3 mb-5">
          {order.items.map((item, idx) => (
            <div key={idx} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 space-y-2.5">
              <div className="flex justify-between items-center text-[12.5px]">
                <span className="font-semibold text-white">{item.productTitle}</span>
                <span className="text-zinc-400 text-[11.5px]">{item.duration}</span>
              </div>

              {item.deliveredCredentials.map((cred, cIdx) => {
                const isUrl = cred.startsWith('http://') || cred.startsWith('https://');
                const isCopied = copiedText === cred;
                return (
                  <div
                    key={cIdx}
                    className="flex items-center justify-between gap-2 bg-black/40 border border-white/10 p-2.5 rounded-xl text-[12px] font-mono"
                  >
                    <span className="text-zinc-200 truncate select-all">{cred}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isUrl && (
                        <a
                          href={cred}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-200"
                          title={isAr ? 'فتح' : 'Open'}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => handleCopy(cred)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold flex items-center gap-1 transition-colors ${
                          isCopied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white/10 hover:bg-white/20 text-white'
                        }`}
                      >
                        {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? (isAr ? 'تم' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          <Link
            href="/orders"
            onClick={onClose}
            className="text-[12.5px] font-semibold text-zinc-300 hover:text-white underline underline-offset-4"
          >
            {isAr ? 'عرض جميع الطلبات' : 'View all orders'}
          </Link>
          <button
            onClick={onClose}
            className="btn-accent px-5 py-2 rounded-xl text-[12.5px] font-semibold"
          >
            {isAr ? 'تم' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
