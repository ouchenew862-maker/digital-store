'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import StoreLogo from './StoreLogo';
import { StoreSettings, UserAccount } from '../lib/types';
import { ShoppingBag, Package, User, LogOut, ChevronDown } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  settings: StoreSettings;
  lang?: 'en' | 'ar';
  onToggleLang?: () => void;
  currentUser?: UserAccount | null;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  onLogout?: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  settings,
  lang = 'ar',
  onToggleLang,
  currentUser,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const isAr = lang === 'ar';
  const announcementText = isAr ? settings.announcement : settings.announcementEn;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const safeAccent =
    !settings.accentColor || settings.accentColor.toUpperCase() === '#0A0A0B'
      ? '#7C5CFF'
      : settings.accentColor;

  return (
    <div className="sticky top-0 z-40 w-full">
      {settings.announcementActive && announcementText && (
        settings.announcementUrl ? (
          <a
            href={settings.announcementUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-white text-center py-2 px-4 text-[12px] font-medium tracking-tight hover:brightness-110 transition-all border-b border-white/10"
            style={{
              background: `linear-gradient(90deg, ${safeAccent}cc, #0ea5e9cc, ${safeAccent}cc)`,
            }}
          >
            {announcementText}
          </a>
        ) : (
          <div
            className="text-white text-center py-2 px-4 text-[12px] font-medium tracking-tight border-b border-white/10"
            style={{
              background: `linear-gradient(90deg, ${safeAccent}cc, #0ea5e9cc, ${safeAccent}cc)`,
            }}
          >
            {announcementText}
          </div>
        )
      )}

      <header className="w-full bg-[#07080D]/80 backdrop-blur-xl border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="shrink-0">
            <StoreLogo
              name={settings.storeName}
              nameEn={settings.storeNameEn}
              tagline={settings.tagline}
              taglineEn={settings.taglineEn}
              logoImageUrl={settings.logoImageUrl}
              accentColor={safeAccent}
              lang={lang}
              size="md"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              {isAr ? 'المنتجات' : 'Catalog'}
            </Link>
            <Link
              href="/orders"
              className="px-3.5 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              {isAr ? 'طلباتي' : 'My Orders'}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {onToggleLang && (
              <button
                type="button"
                onClick={onToggleLang}
                className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 text-[12px] font-semibold transition-all active:scale-95"
                title={isAr ? 'Switch to English' : 'التحويل إلى العربية'}
              >
                {isAr ? 'EN' : 'AR'}
              </button>
            )}

            {/* Auth Button / User Menu */}
            {onOpenAuth && !currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-100 text-[12px] font-semibold transition-all active:scale-95"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{isAr ? 'دخول / تسجيل' : 'Sign in'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="sm:hidden h-9 w-9 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-100 flex items-center justify-center transition-all"
                  aria-label={isAr ? 'تسجيل الدخول' : 'Sign in'}
                >
                  <User className="w-4 h-4" />
                </button>
              </>
            )}

            {currentUser && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="h-9 px-2.5 sm:px-3 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.1] text-white text-[12px] font-semibold flex items-center gap-2 transition-all"
                >
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{ backgroundColor: safeAccent }}
                  >
                    {currentUser.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{currentUser.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                {menuOpen && (
                  <div
                    className={`absolute top-11 ${
                      isAr ? 'left-0' : 'right-0'
                    } w-52 rounded-2xl border border-white/10 bg-[#0F111E]/95 backdrop-blur-xl shadow-2xl p-2 z-50 anim-scale-in`}
                  >
                    <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                      <div className="text-[12.5px] font-semibold text-white truncate">{currentUser.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{currentUser.email}</div>
                    </div>
                    <Link
                      href="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12.5px] text-zinc-200 hover:bg-white/[0.07] transition-colors"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>{isAr ? 'طلباتي' : 'My Orders'}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout?.();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[12.5px] text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تسجيل الخروج' : 'Sign out'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <Link
              href="/orders"
              className="md:hidden h-9 w-9 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 flex items-center justify-center transition-colors"
              aria-label={isAr ? 'طلباتي' : 'Orders'}
            >
              <Package className="w-4 h-4" />
            </Link>

          </div>
        </div>
      </header>
    </div>
  );
}
