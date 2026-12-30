'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import OrderSuccessModal from '@/components/OrderSuccessModal';
import AuthModal from '@/components/AuthModal';
import FloatingContactButton from '@/components/FloatingContactButton';
import { useDigitalStore } from '@/lib/store';
import { Order } from '@/lib/types';
import { Search, Copy, Check, ExternalLink, Package, ArrowLeft } from 'lucide-react';

export default function OrdersPage() {
  const {
    cart,
    cartTotal,
    cartCount,
    orders,
    settings,
    lang,
    toggleLanguage,
    currentUser,
    registerUser,
    loginUser,
    logoutUser,
    removeFromCart,
    updateCartQuantity,
    processCheckout,
  } = useDigitalStore();

  const isAr = lang === 'ar';
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (currentUser?.email) {
      setSearchQuery((prev) => prev || currentUser.email);
    }
  }, [currentUser?.email]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const filteredOrders = orders.filter((ord) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      ord.customerEmail.toLowerCase().includes(q) ||
      ord.orderNumber.toLowerCase().includes(q) ||
      ord.customerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col">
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
        onLogout={logoutUser}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 anim-fade-up">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-400 hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          <span>{isAr ? 'العودة للمتجر' : 'Back to catalog'}</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-[-0.025em]">
              {isAr ? 'طلباتي' : 'My Orders'}
            </h1>
            <p className="text-[13px] text-zinc-400 mt-0.5">
              {isAr ? 'ابحث برقم الطلب أو البريد الإلكتروني' : 'Look up delivered subscriptions by email or order ID.'}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className={`w-3.5 h-3.5 text-zinc-500 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                isAr ? 'right-3' : 'left-3'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث...' : 'Email or order #'}
              className={`w-full py-2 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[12.5px] text-white placeholder-zinc-500 outline-none ${
                isAr ? 'pr-9 pl-3' : 'pl-9 pr-3'
              }`}
            />
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white/[0.02] border border-white/[0.08] rounded-3xl">
            <Package className="w-10 h-10 mx-auto text-zinc-600 mb-2" strokeWidth={1.5} />
            <p className="text-[13.5px] font-semibold text-zinc-300">
              {isAr ? 'لا توجد طلبات مطابقة' : 'No orders found'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 px-4 py-1.5 rounded-xl border border-white/12 bg-white/[0.05] text-[12px] text-white hover:bg-white/[0.1]"
              >
                {isAr ? 'عرض جميع الطلبات' : 'Show all orders'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((ord) => (
              <div key={ord.id} className="surface-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/[0.08]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold font-mono text-white">
                        {ord.orderNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                          ord.paymentStatus === 'paid'
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                            : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                        }`}
                      >
                        {ord.paymentStatus === 'paid'
                          ? isAr ? 'مكتمل' : 'Delivered'
                          : isAr ? 'قيد الانتظار' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-[12px] text-zinc-400 mt-0.5">
                      {ord.customerName} · {ord.customerEmail}
                    </p>
                  </div>

                  <div className={isAr ? 'text-left' : 'text-right'}>
                    <span className="text-[15px] font-bold tabular-nums text-white block">
                      {settings.currency}{ord.totalAmount.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {new Date(ord.createdAt).toLocaleDateString(isAr ? 'ar-SA' : 'en-US')}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 space-y-2.5">
                  {ord.items.map((item, idx) => (
                    <div key={idx} className="bg-white/[0.03] rounded-2xl p-3.5 border border-white/[0.08] space-y-2">
                      <div className="flex justify-between text-[12.5px]">
                        <span className="font-semibold text-white">
                          {item.quantity} × {item.productTitle}
                        </span>
                        <span className="text-zinc-400 text-[11.5px]">{item.duration}</span>
                      </div>

                      {item.deliveredCredentials.map((cred, cIdx) => {
                        const isUrl = cred.startsWith('http://') || cred.startsWith('https://');
                        const isCopied = copiedKey === cred;
                        return (
                          <div
                            key={cIdx}
                            className="flex items-center justify-between gap-2 bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-[12px] font-mono"
                          >
                            <span className="text-zinc-200 truncate select-all">{cred}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {isUrl && (
                                <a
                                  href={cred}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-200"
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
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer settings={settings} lang={lang} />
      <FloatingContactButton settings={settings} lang={lang} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        cartTotal={cartTotal}
        currency={settings.currency}
        lang={lang}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        checkoutItems={cart}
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
      />
    </div>
  );
}
