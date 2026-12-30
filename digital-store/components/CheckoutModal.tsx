'use client';

import React, { useState, useEffect } from 'react';
import { CartItem, Order, UserAccount } from '../lib/types';
import { X, CreditCard, Smartphone, Globe, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkoutItems: CartItem[];
  currency?: string;
  lang?: 'en' | 'ar';
  currentUser?: UserAccount | null;
  onCompleteCheckout: (
    customerName: string,
    customerEmail: string,
    paymentMethod: string,
    items: CartItem[]
  ) => Order;
  onOrderSuccess: (order: Order) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  checkoutItems,
  currency = '$',
  lang = 'ar',
  currentUser,
  onCompleteCheckout,
  onOrderSuccess,
}: CheckoutModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'paypal' | 'mada'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser) {
      setName((prev) => prev || currentUser.name);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [isOpen, currentUser]);

  if (!isOpen || checkoutItems.length === 0) return null;
  const isAr = lang === 'ar';

  const totalAmount = checkoutItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;

    setIsProcessing(true);
    setTimeout(() => {
      const labels: Record<string, string> = {
        card: isAr ? 'بطاقة' : 'Card',
        apple_pay: 'Apple Pay',
        paypal: 'PayPal',
        mada: isAr ? 'مدى' : 'Mada',
      };
      const order = onCompleteCheckout(name.trim(), email.trim(), labels[paymentMethod], checkoutItems);
      setIsProcessing(false);
      setName('');
      setEmail('');
      onClose();
      onOrderSuccess(order);
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#0E101B] border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          disabled={isProcessing}
          className={`absolute top-4 ${isAr ? 'left-4' : 'right-4'} p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors`}
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="text-lg font-bold text-white tracking-[-0.02em]">
          {isAr ? 'إتمام الطلب' : 'Checkout'}
        </h2>
        <p className="text-[12.5px] text-zinc-400 mt-0.5 mb-5">
          {isAr ? 'أدخل بياناتك لاستلام اشتراكك مباشرة.' : 'Enter your details for instant delivery.'}
        </p>

        <div className="mb-5 bg-white/[0.03] rounded-2xl p-3.5 border border-white/[0.08] space-y-2">
          {checkoutItems.map((item) => (
            <div key={item.product.id} className="flex justify-between items-center text-[12.5px]">
              <span className="text-zinc-300 font-medium truncate max-w-[230px]">
                {item.quantity} × {isAr ? item.product.title : item.product.titleEn}
              </span>
              <span className="tabular-nums font-semibold text-white">
                {currency}{(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
          <div className="pt-2.5 border-t border-white/[0.08] flex justify-between items-center text-[13.5px] font-bold text-white">
            <span>{isAr ? 'الإجمالي' : 'Total'}</span>
            <span className="tabular-nums">{currency}{totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
              {isAr ? 'الاسم الكامل' : 'Full name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isAr ? 'أحمد علي' : 'Alex Mercer'}
              className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-white placeholder-zinc-500 text-[13px] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
              {isAr ? 'البريد الإلكتروني' : 'Email address'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-white placeholder-zinc-500 text-[13px] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-zinc-300 mb-2">
              {isAr ? 'طريقة الدفع (وضع التجربة)' : 'Payment method (Demo mode)'}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'card', label: isAr ? 'بطاقة' : 'Card', Icon: CreditCard },
                { id: 'apple_pay', label: 'Apple', Icon: Smartphone },
                { id: 'paypal', label: 'PayPal', Icon: Globe },
                { id: 'mada', label: isAr ? 'مدى' : 'Mada', Icon: ShieldCheck },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id as any)}
                  className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                    paymentMethod === id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.8} />
                  <span className="text-[10.5px] font-semibold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="btn-accent w-full h-11 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isAr ? 'جاري التنفيذ...' : 'Processing...'}</span>
              </>
            ) : (
              <>
                <span>
                  {isAr
                    ? `تأكيد الطلب — ${currency}${totalAmount.toFixed(2)}`
                    : `Pay ${currency}${totalAmount.toFixed(2)}`}
                </span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
