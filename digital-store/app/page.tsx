'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BrandMarquee from '@/components/BrandMarquee';
import NetworkCanvas from '@/components/NetworkCanvas';
import TrustSection from '@/components/TrustSection';
import LicenseCard, { LicenseItem } from '@/components/LicenseCard';
import { brandFor } from '@/lib/brands';
import ProductCard from '@/components/ProductCard';
import ProductDetailsModal from '@/components/ProductDetailsModal';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import OrderSuccessModal from '@/components/OrderSuccessModal';
import AuthModal from '@/components/AuthModal';
import FloatingContactButton from '@/components/FloatingContactButton';
import { useDigitalStore, buildOrderRedirectUrl } from '@/lib/store';
import { Product, CartItem, Order } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '@/lib/categories';
import {
  Search,
  ArrowRight,
  Check,
  Zap,
  ShieldCheck,
  Headphones,
  MessageCircle,
  Send,
  ExternalLink,
} from 'lucide-react';

type SortMode = 'featured' | 'price_asc' | 'price_desc';

export default function HomePage() {
  const {
    products,
    cart,
    cartTotal,
    cartCount,
    settings,
    lang,
    toggleLanguage,
    currentUser,
    registerUser,
    loginUser,
    logoutUser,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    processCheckout,
  } = useDigitalStore();

  const isAr = lang === 'ar';
  const searchInputRef = useRef<HTMLInputElement>(null);
  const catalogRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const [activeDetailsProduct, setActiveDetailsProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [toast, setToast] = useState<{ text: string; actionLabel?: string; onAction?: () => void } | null>(null);

  // Lightweight GPU-only scroll progress indicator
  useEffect(() => {
    let ticking = false;
    const updateProgress = () => {
      const el = progressRef.current;
      if (el) {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        el.style.transform = `scaleX(${ratio})`;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // One delegated pointer listener drives the cursor spotlight on every
  // `.spotlight-card` (cheaper than per-card handlers, works for new cards too).
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return;
    let frame = 0;
    let lastEvent: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      if (!lastEvent) return;
      const target = (lastEvent.target as HTMLElement | null)?.closest?.('.spotlight-card') as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${lastEvent.clientX - rect.left}px`);
      target.style.setProperty('--my', `${lastEvent.clientY - rect.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Keyboard shortcut: "/" focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (text: string, actionLabel?: string, onAction?: () => void) => {
    setToast({ text, actionLabel, onAction });
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    addToCart(product, quantity);
    const name = isAr ? product.title : product.titleEn;
    showToast(
      isAr ? `تمت إضافة ${name} إلى السلة` : `Added ${name} to cart`,
      isAr ? 'عرض' : 'View',
      () => setIsCartOpen(true)
    );
  };

  const visibleProducts = useMemo(() => products.filter((p) => !p.hidden), [products]);

  // Products shown in the hero license card: in-stock, visible, catalog order
  const licenseItems = useMemo<LicenseItem[]>(() => {
    const live = visibleProducts
      .filter((p) => (p.stock ?? 0) > 0)
      .slice(0, 8)
      .map((p) => ({ title: isAr ? p.title : p.titleEn, brand: brandFor(p.id) }));
    if (live.length > 0) return live;
    return [
      {
        title: isAr ? settings.licenseCardTitle.ar : settings.licenseCardTitle.en,
        brand: undefined,
      },
    ];
  }, [visibleProducts, isAr, settings.licenseCardTitle]);

  const featuredProduct = useMemo(() => {
    if (!settings.showFeatured) return null;
    if (selectedCategory !== 'all' || searchQuery.trim()) return null;
    return visibleProducts.find((p) => p.featured) || null;
  }, [visibleProducts, settings.showFeatured, selectedCategory, searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visibleProducts.filter((p) => {
      const matchesSearch =
        !q ||
        p.titleEn.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.taglineEn.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    });

    if (sortMode === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortMode === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [visibleProducts, searchQuery, selectedCategory, sortMode]);

  const handleOrderNow = (product: Product, quantity = 1) => {
    setCheckoutItems([{ product, quantity }]);
    setIsCheckoutOpen(true);
  };

  const handleCartCheckout = () => {
    setCheckoutItems([...cart]);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const categories = [
    { id: 'all', label: isAr ? 'الكل' : 'All' },
    ...CATEGORY_ORDER.map((id) => ({
      id,
      label: isAr ? CATEGORY_LABELS[id].ar : CATEGORY_LABELS[id].en,
    })),
  ];

  const gridClass =
    settings.gridCols === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  const heroTitle = isAr ? settings.heroTitle : settings.heroTitleEn;
  const heroSubtitle = isAr ? settings.heroSubtitle : settings.heroSubtitleEn;
  const currency = settings.currency || '$';
  const safeAccent =
    !settings.accentColor || settings.accentColor.toUpperCase() === '#0A0A0B'
      ? '#7C5CFF'
      : settings.accentColor;

  const featuredRedirectUrl = featuredProduct
    ? buildOrderRedirectUrl(settings, featuredProduct, lang, 1)
    : null;
  const featuredExternal = Boolean(featuredRedirectUrl);
  const featuredOutOfStock = (featuredProduct?.stock ?? 0) <= 0;

  const renderOrderBtnIcon = () => {
    if (!featuredExternal) return <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />;
    if (settings.orderButtonPlatform === 'telegram') return <Send className="w-3.5 h-3.5" />;
    if (settings.orderButtonPlatform === 'whatsapp') return <MessageCircle className="w-3.5 h-3.5" />;
    return <ExternalLink className="w-3.5 h-3.5" />;
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Hairline scroll progress bar */}
      <div
        ref={progressRef}
        className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left pointer-events-none"
        style={{
          transform: 'scaleX(0)',
          background: `linear-gradient(90deg, ${safeAccent}, #22D3EE)`,
        }}
      />

      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        settings={settings}
        lang={lang}
        onToggleLang={toggleLanguage}
        currentUser={currentUser}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setAuthOpen(true);
        }}
        onLogout={() => {
          logoutUser();
          showToast(isAr ? 'تم تسجيل الخروج' : 'Signed out');
        }}
      />

      <main className="flex-1">
        {/* Luxury Dark Hero */}
        {settings.showHero && (
          <section className="relative overflow-hidden border-b border-white/[0.06]">
            <div className="hero-grid absolute inset-0 pointer-events-none" />
            {settings.showNetwork && (
              <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_30%,transparent_100%)]">
                <NetworkCanvas />
              </div>
            )}
            <div
              className="hero-orb -top-24 left-1/4 w-[380px] h-[280px]"
              style={{ backgroundColor: safeAccent }}
            />
            <div
              className="hero-orb top-10 right-1/4 w-[280px] h-[220px]"
              style={{ backgroundColor: '#06B6D4', animationDelay: '-4s' }}
            />
            <div
              className="hero-orb -bottom-16 left-1/2 w-[340px] h-[200px]"
              style={{ backgroundColor: 'var(--gold)', opacity: 0.16, animationDelay: '-7s' }}
            />

            {settings.showLicenseCard && (
              <div
                className={`hidden lg:block absolute top-12 ${isAr ? 'left-[7%]' : 'right-[7%]'} w-[330px] z-[2] pointer-events-none`}
              >
                <LicenseCard
                  isAr={isAr}
                  storeName={isAr ? settings.storeName : settings.storeNameEn}
                  items={licenseItems}
                  keyText={settings.licenseCardKey}
                />
              </div>
            )}

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                <div className="max-w-2xl">
                  <div className="anim-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 backdrop-blur-md text-[12px] font-medium text-zinc-200 mb-5">
                    <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ backgroundColor: safeAccent }} /><span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: safeAccent }} /></span>
                    <span>{isAr ? 'متجر اشتراكات رقمية موثوق' : 'Verified digital subscriptions'}</span>
                  </div>

                  <h1
                    className={`anim-reveal text-gradient-live text-[34px] sm:text-[54px] font-extrabold leading-[1.1] ${
                      isAr ? 'tracking-normal' : 'tracking-[-0.04em]'
                    }`}
                    style={{ animationDelay: '70ms' }}
                  >
                    {heroTitle}
                  </h1>

                  {heroSubtitle && (
                    <p
                      className="anim-fade-up mt-5 text-[15.5px] sm:text-[17.5px] text-zinc-400 leading-relaxed max-w-xl"
                      style={{ animationDelay: '140ms' }}
                    >
                      {heroSubtitle}
                    </p>
                  )}

                  <div
                    className="anim-fade-up mt-8 flex flex-wrap items-center gap-3"
                    style={{ animationDelay: '210ms' }}
                  >
                    <button
                      type="button"
                      onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })}
                      className="btn-accent h-11 px-6 rounded-xl text-[13.5px] font-semibold flex items-center gap-2 group"
                    >
                      <span>{isAr ? 'تصفح الاشتراكات' : 'Explore plans'}</span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isAr
                            ? 'rotate-180 group-hover:-translate-x-1'
                            : 'group-hover:translate-x-1'
                        }`}
                      />
                    </button>

                    {!currentUser && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('register');
                          setAuthOpen(true);
                        }}
                        className="h-11 px-5 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-100 text-[13.5px] font-semibold transition-all active:scale-95"
                      >
                        {isAr ? 'إنشاء حساب' : 'Create account'}
                      </button>
                    )}
                  </div>
                  {settings.showLicenseCard && (
                    <div className="lg:hidden mt-9 max-w-[330px]">
                      <LicenseCard
                        isAr={isAr}
                        storeName={isAr ? settings.storeName : settings.storeNameEn}
                        items={licenseItems}
                        keyText={settings.licenseCardKey}
                      />
                    </div>
                  )}
                </div>

                {/* Minimal Glass Stats */}
                <div
                  className="anim-fade-up luxury-glass flex items-center gap-6 px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-md shrink-0"
                  style={{ animationDelay: '260ms' }}
                >
                  <div>
                    <div className="text-2xl font-bold tabular-nums text-white tracking-[-0.03em]">
                      24/7
                    </div>
                    <div className="text-[11.5px] font-medium text-zinc-400 mt-0.5">
                      {isAr ? 'تسليم فوري' : 'Instant delivery'}
                    </div>
                  </div>
                  <div className="w-px h-9 bg-white/10" />
                  <div>
                    <div className="text-2xl font-bold tabular-nums text-white tracking-[-0.03em]">
                      100%
                    </div>
                    <div className="text-[11.5px] font-medium text-zinc-400 mt-0.5">
                      {isAr ? 'ضمان كامل' : 'Full warranty'}
                    </div>
                  </div>
                  <div className="w-px h-9 bg-white/10 hidden sm:block" />
                  <div className="hidden sm:block">
                    <div className="text-2xl font-bold tabular-nums text-white tracking-[-0.03em]">
                      {visibleProducts.length}+
                    </div>
                    <div className="text-[11.5px] font-medium text-zinc-400 mt-0.5">
                      {isAr ? 'خدمة رقمية' : 'Digital plans'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Brand LOGOS Marquee (No text!) */}
        {settings.showMarquee && <BrandMarquee lang={lang} />}

        {/* Featured Spotlight Card */}
        {featuredProduct && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12">
            <div
              className="anim-fade-up surface-card spotlight-card overflow-hidden grid grid-cols-1 md:grid-cols-2 group"
              style={{ animationDelay: '100ms' }}
            >
              <button
                type="button"
                onClick={() => setActiveDetailsProduct(featuredProduct)}
                className="card-sheen relative aspect-[16/10] md:aspect-auto md:min-h-[300px] w-full overflow-hidden bg-[#16192A] block focus:outline-none"
              >
                <img
                  src={featuredProduct.imageUrl}
                  alt={isAr ? featuredProduct.title : featuredProduct.titleEn}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F19]/80 via-transparent to-black/15" />
                <span
                  className={`absolute top-4 ${isAr ? 'right-4' : 'left-4'} px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10.5px] font-bold tracking-[0.06em] border border-white/15`}
                >
                  {isAr ? '★ الأكثر تميزاً' : '★ Featured'}
                </span>
              </button>

              <div className="p-6 sm:p-9 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300">
                      {isAr ? featuredProduct.duration : featuredProduct.durationEn}
                    </span>
                    {/* Availability ONLY — no quantity number */}
                    {settings.showStock && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${
                          featuredOutOfStock
                            ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                            : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            featuredOutOfStock ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
                          }`}
                        />
                        {featuredOutOfStock
                          ? isAr ? 'غير متوفر' : 'Unavailable'
                          : isAr ? 'متوفر' : 'Available'}
                      </span>
                    )}
                  </div>

                  <h2
                    onClick={() => setActiveDetailsProduct(featuredProduct)}
                    className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em] cursor-pointer hover:text-[var(--accent)] transition-colors"
                  >
                    {isAr ? featuredProduct.title : featuredProduct.titleEn}
                  </h2>

                  <p className="text-[13.5px] text-zinc-400 leading-relaxed">
                    {isAr ? featuredProduct.tagline : featuredProduct.taglineEn}
                  </p>

                  <ul className="pt-1 space-y-2">
                    {(isAr
                      ? featuredProduct.features
                      : featuredProduct.featuresEn || featuredProduct.features
                    )
                      .slice(0, 3)
                      .map((f, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-[13px] text-zinc-200">
                          <span
                            className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: 'var(--accent-soft)', color: safeAccent }}
                          >
                            <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl font-bold text-white tracking-[-0.03em]">
                      {currency}{featuredProduct.price.toFixed(2)}
                    </span>
                    {settings.showDiscount && featuredProduct.originalPrice > featuredProduct.price && (
                      <span className="text-sm text-zinc-500 line-through">
                        {currency}{featuredProduct.originalPrice.toFixed(0)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!featuredExternal && (
                      <button
                        type="button"
                        disabled={featuredOutOfStock}
                        onClick={() => handleAddToCart(featuredProduct, 1)}
                        className="h-10 px-4 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-100 text-[12.5px] font-semibold transition-all active:scale-95 disabled:opacity-40"
                      >
                        {isAr ? 'أضف للسلة' : 'Add to cart'}
                      </button>
                    )}

                    {featuredExternal && !featuredOutOfStock ? (
                      <a
                        href={featuredRedirectUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-accent h-10 px-5 rounded-xl text-[12.5px] font-semibold flex items-center gap-2"
                      >
                        <span>
                          {isAr
                            ? settings.orderButtonLabelAr || 'اطلب الآن'
                            : settings.orderButtonLabelEn || 'Order now'}
                        </span>
                        {renderOrderBtnIcon()}
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled={featuredOutOfStock}
                        onClick={() => handleOrderNow(featuredProduct, 1)}
                        className="btn-accent h-10 px-5 rounded-xl text-[12.5px] font-semibold flex items-center gap-1.5 disabled:opacity-40"
                      >
                        <span>{featuredOutOfStock ? (isAr ? 'غير متوفر' : 'Unavailable') : isAr ? 'اطلب الآن' : 'Order now'}</span>
                        {!featuredOutOfStock && renderOrderBtnIcon()}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Catalog Controls & Grid */}
        <section
          ref={catalogRef}
          className="cv-auto max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14 scroll-mt-16"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/[0.08] mb-8">
            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-1.5 rounded-xl text-[12.5px] font-semibold whitespace-nowrap transition-all active:scale-95 border ${
                      active
                        ? 'text-white border-transparent shadow-lg'
                        : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/[0.06]'
                    }`}
                    style={
                      active
                        ? {
                            background: `linear-gradient(135deg, ${safeAccent}, color-mix(in srgb, ${safeAccent} 72%, #22d3ee))`,
                            boxShadow: `0 6px 20px -8px ${safeAccent}`,
                          }
                        : undefined
                    }
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Search + Sort */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex-1 md:w-56">
                <Search
                  className={`w-3.5 h-3.5 text-zinc-500 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                    isAr ? 'right-3' : 'left-3'
                  }`}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث عن اشتراك...' : 'Search plans...'}
                  className={`w-full py-2 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[12.5px] text-white placeholder-zinc-500 outline-none transition-colors ${
                    isAr ? 'pr-9 pl-8' : 'pl-9 pr-8'
                  }`}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className={`absolute top-1/2 -translate-y-1/2 text-[11px] text-zinc-400 hover:text-white ${
                      isAr ? 'left-2.5' : 'right-2.5'
                    }`}
                  >
                    ✕
                  </button>
                ) : (
                  <kbd
                    className={`hidden sm:inline-block absolute top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-zinc-500 bg-white/[0.05] rounded border border-white/10 ${
                      isAr ? 'left-2' : 'right-2'
                    }`}
                  >
                    /
                  </kbd>
                )}
              </div>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-[36px] px-3 bg-white/[0.04] border border-white/10 rounded-xl text-[12px] font-medium text-zinc-200 outline-none focus:border-[var(--accent)]"
                aria-label="Sort products"
              >
                <option value="featured">{isAr ? 'الترتيب' : 'Featured'}</option>
                <option value="price_asc">{isAr ? 'الأقل سعراً' : 'Price: Low'}</option>
                <option value="price_desc">{isAr ? 'الأعلى سعراً' : 'Price: High'}</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-white/[0.08] anim-fade-in">
              <p className="text-sm font-semibold text-zinc-300">
                {isAr ? 'لا توجد منتجات مطابقة' : 'No matching products'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-3 px-4 py-2 rounded-xl border border-white/12 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-semibold text-white transition-colors"
              >
                {isAr ? 'عرض الكل' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div className={`grid ${gridClass} gap-4 sm:gap-5`}>
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  settings={settings}
                  index={idx}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  onOrderNow={(p) => handleOrderNow(p, 1)}
                  onOpenDetails={(p) => setActiveDetailsProduct(p)}
                  lang={lang}
                />
              ))}
            </div>
          )}
        </section>

        <TrustSection
          lang={lang}
          warranty={settings.warrantyItems}
          faq={settings.faqItems}
          showWarranty={settings.showWarranty}
          showFaq={settings.showFaq}
        />
      </main>

      <Footer settings={settings} lang={lang} />

      {/* Right-side Floating Contact Button */}
      <FloatingContactButton settings={settings} lang={lang} />

      {/* Floating Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 anim-toast">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#141728]/95 backdrop-blur-xl text-white text-[12.5px] font-medium shadow-2xl border border-white/15 whitespace-nowrap">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{toast.text}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  toast.onAction?.();
                }}
                className="text-zinc-300 hover:text-white underline underline-offset-2 font-semibold"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}

      <ProductDetailsModal
        product={activeDetailsProduct}
        settings={settings}
        onClose={() => setActiveDetailsProduct(null)}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOrderNow}
        lang={lang}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        cartTotal={cartTotal}
        currency={settings.currency}
        lang={lang}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onProceedToCheckout={handleCartCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        checkoutItems={checkoutItems}
        currency={settings.currency}
        lang={lang}
        currentUser={currentUser}
        onCompleteCheckout={processCheckout}
        onOrderSuccess={(order) => setSuccessOrder(order)}
      />

      <OrderSuccessModal
        order={successOrder}
        currency={settings.currency}
        lang={lang}
        onClose={() => setSuccessOrder(null)}
      />

      <AuthModal
        isOpen={authOpen}
        initialMode={authMode}
        lang={lang}
        onClose={() => setAuthOpen(false)}
        onLogin={loginUser}
        onRegister={registerUser}
        onSuccess={(msg) => showToast(msg)}
      />
    </div>
  );
}
