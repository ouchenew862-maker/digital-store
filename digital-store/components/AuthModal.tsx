'use client';

import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  lang?: 'en' | 'ar';
  onClose: () => void;
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onRegister: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  onSuccess?: (message: string) => void;
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  lang = 'ar',
  onClose,
  onLogin,
  onRegister,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = onLogin(email, password);
      if (!res.ok) {
        setError(res.error || (isAr ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials'));
        return;
      }
      onSuccess?.(isAr ? 'تم تسجيل الدخول بنجاح' : 'Welcome back!');
    } else {
      const res = onRegister(name, email, password);
      if (!res.ok) {
        setError(res.error || (isAr ? 'تعذر إنشاء الحساب' : 'Could not create account'));
        return;
      }
      onSuccess?.(isAr ? 'تم إنشاء حسابك بنجاح' : 'Account created!');
    }

    setName('');
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0E101B]/95 backdrop-blur-xl p-6 sm:p-7 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)] overflow-hidden anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle top accent glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ backgroundColor: 'var(--accent)' }}
        />

        <button
          type="button"
          onClick={onClose}
          className={`absolute top-4 ${isAr ? 'left-4' : 'right-4'} z-10 w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors`}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative mb-6">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4 border border-white/15"
            style={{ backgroundColor: 'var(--accent-soft)' }}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-[-0.02em]">
            {mode === 'login'
              ? isAr ? 'تسجيل الدخول' : 'Sign in'
              : isAr ? 'إنشاء حساب جديد' : 'Create account'}
          </h2>
          <p className="text-[13px] text-zinc-400 mt-1">
            {mode === 'login'
              ? isAr ? 'ادخل لحسابك لتتبع طلباتك بسهولة.' : 'Access your account and track orders.'
              : isAr ? 'سجّل الآن للاستمتاع بتجربة شراء أسرع.' : 'Join for faster checkout & order tracking.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="relative grid grid-cols-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.07] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-[12.5px] font-semibold transition-all ${
              mode === 'login'
                ? 'bg-white text-[#07080D] shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {isAr ? 'تسجيل الدخول' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-[12.5px] font-semibold transition-all ${
              mode === 'register'
                ? 'bg-white text-[#07080D] shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {isAr ? 'إنشاء حساب' : 'Sign up'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
                {isAr ? 'الاسم الكامل' : 'Full name'}
              </label>
              <div className="relative">
                <User
                  className={`w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                    isAr ? 'right-3.5' : 'left-3.5'
                  }`}
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? 'مثال: أمين بن علي' : 'Alex Mercer'}
                  className={`w-full py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[13px] text-white placeholder-zinc-500 outline-none transition-colors ${
                    isAr ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                  }`}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
              {isAr ? 'البريد الإلكتروني' : 'Email address'}
            </label>
            <div className="relative">
              <Mail
                className={`w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isAr ? 'right-3.5' : 'left-3.5'
                }`}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={`w-full py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[13px] text-white placeholder-zinc-500 outline-none transition-colors ${
                  isAr ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
              {isAr ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative">
              <Lock
                className={`w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isAr ? 'right-3.5' : 'left-3.5'
                }`}
              />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[13px] text-white placeholder-zinc-500 outline-none transition-colors ${
                  isAr ? 'pr-10 pl-10' : 'pl-10 pr-10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className={`absolute top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 ${
                  isAr ? 'left-3.5' : 'right-3.5'
                }`}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-[12px] font-medium text-rose-400 flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            className="btn-accent w-full h-11 rounded-xl text-[13.5px] font-semibold flex items-center justify-center gap-2 mt-2"
          >
            <span>
              {mode === 'login'
                ? isAr ? 'دخول' : 'Sign in'
                : isAr ? 'إنشاء الحساب' : 'Create account'}
            </span>
            <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </form>
      </div>
    </div>
  );
}
