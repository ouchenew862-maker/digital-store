'use client';

import React, { useState, useEffect } from 'react';
import { Product, StoreSettings } from '../lib/types';
import { buildOrderRedirectUrl } from '../lib/store';
import { X, Check, Minus, Plus, ArrowRight, ShoppingBag, MessageCircle, Send, ExternalLink } from 'lucide-react';

interface ProductDetailsModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onOrderNow: (product: Product, quantity: number) => void;
  lang?: 'en' | 'ar';
}

export default function ProductDetailsModal({
  product,
  settings,
  onClose,
  onAddToCart,
  onOrderNow,
  lang = 'ar',
}: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;
  const isAr = lang === 'ar';
  const currency = settings.currency || '$';
  const maxStock = Math.max(0, product.stock ?? 0);
  const outOfStock = maxStock === 0;
  const title = isAr ? product.title : product.titleEn;
  const tagline = isAr ? product.tagline : product.taglineEn;
  const duration = isAr ? product.duration : product.durationEn;
  const features = isAr ? product.features : (product.featuresEn || product.features);

  const redirectUrl = buildOrderRedirectUrl(settings, product, lang, quantity);
  const isExternal = Boolean(redirectUrl);
  const ctaLabel = isExternal
    ? isAr
      ? settings.orderButtonLabelAr || 'اطلب الآن'
      : settings.orderButtonLabelEn || 'Order now'
    : isAr
    ? 'اطلب الآن'
    : 'Order now';

  const renderIcon = () => {
    if (!isExternal) return <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />;
    if (settings.orderButtonPlatform === 'telegram') return <Send className="w-3.5 h-3.5" />;
    if (settings.orderButtonPlatform === 'whatsapp') return <MessageCircle className="w-3.5 h-3.5" />;
    return <ExternalLink className="w-3.5 h-3.5" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#0E101B] rounded-3xl overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] border border-white/10 anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-3.5 ${isAr ? 'left-3.5' : 'right-3.5'} z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-zinc-200 border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors`}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-[16/9] w-full bg-[#16192A]">
          <img src={product.imageUrl} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E101B] via-transparent to-transparent" />
          <div className={`absolute bottom-3 ${isAr ? 'right-4' : 'left-4'} flex items-center gap-2`}>
            {settings.showDuration && (
              <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-zinc-100 text-[11px] font-medium border border-white/10">
                {duration}
              </span>
            )}
            {/* Availability status ONLY — no quantity */}
            {settings.showStock && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-md border ${
                  outOfStock
                    ? 'bg-rose-500/20 border-rose-500/35 text-rose-300'
                    : 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${outOfStock ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                {outOfStock
                  ? isAr ? 'غير متوفر' : 'Unavailable'
                  : isAr ? 'متوفر' : 'Available'}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-white tracking-[-0.02em]">{title}</h2>
            <p className="text-[13px] text-zinc-400 mt-1">{tagline}</p>
          </div>

          {features && features.length > 0 && (
            <ul className="space-y-2.5">
              {features.slice(0, 4).map((feat, idx) => (
                <li key={idx} className="flex items-center gap-2.5 text-[13px] text-zinc-200">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Check className="w-3 h-3" strokeWidth={2.6} />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          )}

          {!outOfStock && (
            <div className="flex items-center justify-between bg-white/[0.03] rounded-2xl px-4 py-2.5 border border-white/[0.08]">
              <span className="text-[12.5px] font-semibold text-zinc-300">
                {isAr ? 'الكمية المطلوبة' : 'Quantity'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 text-zinc-200 flex items-center justify-center hover:bg-white/[0.12] transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-sm font-bold tabular-nums text-white w-5 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 text-zinc-200 flex items-center justify-center hover:bg-white/[0.12] transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <div className="tabular-nums">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-white tracking-[-0.025em]">
                  {currency}{(product.price * quantity).toFixed(2)}
                </span>
                {settings.showDiscount && product.originalPrice > product.price && (
                  <span className="text-xs text-zinc-500 line-through">
                    {currency}{(product.originalPrice * quantity).toFixed(0)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isExternal && (
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="h-10 px-3.5 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-40 text-zinc-100 text-[12px] font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{isAr ? 'للسلة' : 'Add'}</span>
                </button>
              )}

              {isExternal && !outOfStock ? (
                <a
                  href={redirectUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="btn-accent h-10 px-5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1.5"
                >
                  <span>{ctaLabel}</span>
                  {renderIcon()}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onOrderNow(product, quantity);
                    onClose();
                  }}
                  className="btn-accent h-10 px-5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1.5 disabled:opacity-40"
                >
                  <span>{outOfStock ? (isAr ? 'غير متوفر' : 'Unavailable') : ctaLabel}</span>
                  {!outOfStock && renderIcon()}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
