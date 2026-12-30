'use client';

import React, { useState } from 'react';
import { Product, StoreSettings } from '../lib/types';
import { buildOrderRedirectUrl } from '../lib/store';
import { BRANDS, brandFor } from '../lib/brands';
import BrandLogo from './BrandLogo';
import { Plus, Check, ArrowRight, MessageCircle, Send, ExternalLink } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  index?: number;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onOpenDetails: (product: Product) => void;
  lang?: 'en' | 'ar';
}

export default function ProductCard({
  product,
  settings,
  index = 0,
  onAddToCart,
  onOrderNow,
  onOpenDetails,
  lang = 'ar',
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const isAr = lang === 'ar';
  const currency = settings.currency || '$';
  const outOfStock = (product.stock ?? 0) <= 0;
  const title = isAr ? product.title : product.titleEn;
  const tagline = isAr ? product.tagline : product.taglineEn;
  const duration = isAr ? product.duration : product.durationEn;
  const badge = isAr ? product.badge : product.badgeEn;

  const redirectUrl = buildOrderRedirectUrl(settings, product, lang, 1);
  const isExternal = Boolean(redirectUrl);

  const handleQuickAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 950);
  };

  const renderOrderIcon = () => {
    if (!isExternal) {
      return (
        <ArrowRight
          className={`w-3 h-3 transition-transform duration-200 ${
            isAr ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
          }`}
        />
      );
    }
    if (settings.orderButtonPlatform === 'telegram') return <Send className="w-3 h-3" />;
    if (settings.orderButtonPlatform === 'whatsapp') return <MessageCircle className="w-3 h-3" />;
    return <ExternalLink className="w-3 h-3" />;
  };

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <article
      className="surface-card spotlight-card reveal-on-scroll group overflow-hidden flex flex-col"
      data-index={index}
    >
      {/* Image with sheen sweep */}
      <button
        type="button"
        onClick={() => onOpenDetails(product)}
        className="card-sheen relative aspect-[16/10] w-full overflow-hidden bg-[#16192A] block focus:outline-none"
      >
        {(() => {
          const brand = brandFor(product.id);
          const hex = brand ? BRANDS[brand].hex : '#7C5CFF';
          return (
            <div className="absolute inset-0 overflow-hidden">
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-[0.18] scale-110 transition-transform duration-700 ease-out group-hover:scale-125"
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 44%, ${hex}3D, transparent 62%), linear-gradient(160deg, #161A2B 0%, #0A0C14 100%)`,
                }}
              />
              <div className="hero-grid absolute inset-0 opacity-60" />
              <div className="absolute inset-0 flex items-center justify-center">
                {brand ? (
                  <BrandLogo
                    brand={brand}
                    className="h-16 w-auto transition-transform duration-700 ease-out group-hover:scale-110 drop-shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
                  />
                ) : (
                  <span className="text-5xl font-extrabold text-white/90 transition-transform duration-700 group-hover:scale-110">
                    {title.charAt(0)}
                  </span>
                )}
              </div>
            </div>
          );
        })()}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F19]/85 via-transparent to-black/15 pointer-events-none" />

        {badge && (
          <span
            className={`absolute top-3 ${isAr ? 'right-3' : 'left-3'} px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-semibold tracking-[0.04em] border border-white/15`}
          >
            {badge}
          </span>
        )}

        {settings.showDiscount && discountPercent >= 10 && (
          <span
            className={`absolute top-3 ${isAr ? 'left-3' : 'right-3'} px-2 py-0.5 rounded-full text-[10px] font-bold text-white border border-white/15`}
            style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 85%, transparent)' }}
          >
            -{discountPercent}%
          </span>
        )}

        {settings.showDuration && duration && (
          <span
            className={`absolute bottom-3 ${isAr ? 'right-3' : 'left-3'} px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-md text-zinc-100 text-[10.5px] font-medium border border-white/10`}
          >
            {duration}
          </span>
        )}
      </button>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <h3
            onClick={() => onOpenDetails(product)}
            className="text-[15px] font-semibold text-white group-hover:text-[var(--accent)] cursor-pointer transition-colors tracking-[-0.015em] line-clamp-1"
          >
            {title}
          </h3>

          <p className="text-[12.5px] text-zinc-400 leading-snug line-clamp-1">
            {tagline}
          </p>

          {/* Availability ONLY — NO stock quantity number */}
          {settings.showStock && (
            <div className="pt-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  outOfStock
                    ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                    : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    outOfStock ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
                  }`}
                />
                {outOfStock
                  ? isAr ? 'غير متوفر' : 'Unavailable'
                  : isAr ? 'متوفر' : 'Available'}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-[18px] font-bold text-white tracking-[-0.025em]">
              {currency}{product.price.toFixed(2)}
            </span>
            {settings.showDiscount && product.originalPrice > product.price && (
              <span className="text-[11.5px] text-zinc-500 line-through">
                {currency}{product.originalPrice.toFixed(0)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {!isExternal && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleQuickAdd}
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all active:scale-90 disabled:opacity-35 ${
                  justAdded
                    ? 'border-emerald-500 bg-emerald-500 text-white anim-pop'
                    : 'border-white/12 bg-white/[0.04] hover:bg-white/[0.1] text-zinc-200'
                }`}
                aria-label={isAr ? 'أضف للسلة' : 'Add to cart'}
                title={isAr ? 'أضف للسلة' : 'Add to cart'}
              >
                {justAdded ? <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> : <Plus className="w-3.5 h-3.5" />}
              </button>
            )}

            {isExternal && !outOfStock ? (
              <a
                href={redirectUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent h-8 px-3.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5"
              >
                <span>{isAr ? 'اطلب' : 'Order'}</span>
                {renderOrderIcon()}
              </a>
            ) : (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onOrderNow(product)}
                className="btn-accent h-8 px-3.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>{outOfStock ? (isAr ? 'غير متوفر' : 'Out') : isAr ? 'اطلب' : 'Order'}</span>
                {!outOfStock && renderOrderIcon()}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
