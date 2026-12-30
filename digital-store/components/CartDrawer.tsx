'use client';

import React from 'react';
import { CartItem } from '../lib/types';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  cartTotal: number;
  currency?: string;
  lang?: 'en' | 'ar';
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  cartTotal,
  currency = '$',
  lang = 'ar',
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/65 backdrop-blur-sm anim-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className={`absolute inset-y-0 ${isAr ? 'left-0' : 'right-0'} max-w-full flex`}>
        <div
          className={`w-screen max-w-sm bg-[#0C0E18]/98 backdrop-blur-xl ${
            isAr ? 'border-r anim-drawer-left' : 'border-l anim-drawer-right'
          } border-white/10 p-5 flex flex-col shadow-2xl`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-white" />
              <h2 className="text-[15px] font-bold text-white tracking-[-0.015em]">
                {isAr ? 'السلة' : 'Cart'}
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.08] text-zinc-200 font-semibold tabular-nums">
                {cart.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
            {cart.length === 0 ? (
              <div className="text-center py-20 text-zinc-500">
                <ShoppingBag className="w-10 h-10 mx-auto text-zinc-600 mb-3" strokeWidth={1.4} />
                <p className="text-[13.5px] font-semibold text-zinc-200">
                  {isAr ? 'سلتك فارغة' : 'Your cart is empty'}
                </p>
                <p className="text-[12px] text-zinc-500 mt-1">
                  {isAr ? 'أضف منتجاً للبدء' : 'Add a subscription to continue.'}
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.08] p-3 rounded-2xl"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.titleEn}
                    className="w-14 h-11 rounded-xl object-cover shrink-0 bg-[#16192A]"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="text-[12.5px] font-semibold text-white truncate">
                      {isAr ? item.product.title : item.product.titleEn}
                    </h4>
                    <span className="text-[11px] text-zinc-400 tabular-nums block">
                      {currency}{item.product.price.toFixed(2)}
                    </span>

                    <div className="flex items-center gap-2 mt-1.5">
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-md bg-white/[0.06] border border-white/10 text-zinc-200 flex items-center justify-center hover:bg-white/[0.12]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[12px] tabular-nums font-semibold text-white w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          onUpdateQuantity(
                            item.product.id,
                            Math.min(10, item.quantity + 1)
                          )
                        }
                        className="w-6 h-6 rounded-md bg-white/[0.06] border border-white/10 text-zinc-200 flex items-center justify-center hover:bg-white/[0.12]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-[13px] font-bold text-white tabular-nums">
                      {currency}{(item.product.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="text-zinc-500 hover:text-rose-400 transition-colors"
                      aria-label="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-zinc-400">
                  {isAr ? 'الإجمالي' : 'Total'}
                </span>
                <span className="text-xl font-bold text-white tabular-nums tracking-[-0.02em]">
                  {currency}{cartTotal.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="btn-accent w-full h-11 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2"
              >
                <span>{isAr ? 'متابعة الطلب' : 'Continue to checkout'}</span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
