'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import StoreLogo from '@/components/StoreLogo';
import { useDigitalStore } from '@/lib/store';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '@/lib/categories';
import {
  Product,
  SubscriptionCategory,
  DeliveryMethod,
  StoreSettings,
  FontChoice,
  RadiusChoice,
  ContactPlatform,
  OrderButtonMode,
  WarrantyItem,
  FaqItem,
} from '@/lib/types';
import {
  Lock,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Package,
  ShoppingBag,
  BarChart3,
  Settings,
  KeyRound,
  Upload,
  Check,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Palette,
  FileText,
  Copy,
  Download,
  Search,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Star,
  Link2,
  MessageCircle,
  Send,
  Camera,
  Globe,
} from 'lucide-react';

const OWNER_SESSION_KEY = 'vendra_owner_session_v5';

const ACCENT_PRESETS = [
  { name: 'Violet', hex: '#7C5CFF' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Cobalt', hex: '#3B82F6' },
  { name: 'Rose', hex: '#F43F5E' },
  { name: 'Amber', hex: '#F59E0B' },
];

const PLATFORM_OPTIONS: {
  id: ContactPlatform;
  labelAr: string;
  labelEn: string;
  placeholder: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'whatsapp',
    labelAr: 'واتساب',
    labelEn: 'WhatsApp',
    placeholder: 'https://wa.me/213550000000',
    Icon: MessageCircle,
  },
  {
    id: 'telegram',
    labelAr: 'تلغرام',
    labelEn: 'Telegram',
    placeholder: 'https://t.me/username',
    Icon: Send,
  },
  {
    id: 'instagram',
    labelAr: 'إنستغرام',
    labelEn: 'Instagram',
    placeholder: 'https://instagram.com/username',
    Icon: Camera,
  },
  {
    id: 'custom',
    labelAr: 'رابط مخصص',
    labelEn: 'Custom URL',
    placeholder: 'https://example.com',
    Icon: Globe,
  },
];

const IMAGE_PRESETS = [
  { label: 'Canva', url: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=85' },
  { label: 'CapCut', url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=85' },
  { label: 'ChatGPT', url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1000&q=85' },
  { label: 'YouTube', url: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1000&q=85' },
  { label: 'Netflix', url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=1000&q=85' },
  { label: 'Spotify', url: 'https://images.unsplash.com/photo-1614680376593-902f749f7ffc?auto=format&fit=crop&w=1000&q=85' },
  { label: 'Adobe', url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=85' },
  { label: 'Telegram', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=85' },
];

type TabId = 'overview' | 'links' | 'products' | 'inventory' | 'orders' | 'appearance' | 'content' | 'settings';

const inputCls =
  'w-full px-3 py-2.5 bg-white/[0.04] border border-white/10 focus:border-[var(--accent)] rounded-xl text-[12.5px] text-white placeholder-zinc-500 outline-none transition-colors';

export default function AdminPage() {
  const {
    products,
    orders,
    settings,
    saveSettings,
    lang,
    toggleLanguage,
    addProduct,
    updateProduct,
    duplicateProduct,
    toggleProductVisibility,
    toggleProductFeatured,
    moveProduct,
    deleteProduct,
    toggleOrderStatus,
    deleteOrder,
    clearAllOrders,
    addAccountsBatch,
    exportBackupJson,
    importBackupJson,
    resetToDemo,
  } = useDigitalStore();

  const isAr = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  // Auth Gate
  const [isAuth, setIsAuth] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    try {
      setIsAuth(localStorage.getItem(OWNER_SESSION_KEY) === 'true');
    } catch {}
    setAuthReady(true);
  }, []);

  const currentOwnerPin = settings.ownerPin || 'admin2026';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === currentOwnerPin) {
      setIsAuth(true);
      setPinError('');
      try {
        localStorage.setItem(OWNER_SESSION_KEY, 'true');
      } catch {}
    } else {
      setPinError(isAr ? 'رمز الدخول غير صحيح' : 'Incorrect passcode');
    }
  };

  const handleLogout = () => {
    setIsAuth(false);
    setPinInput('');
    try {
      localStorage.removeItem(OWNER_SESSION_KEY);
    } catch {}
  };

  // Tabs & Search
  const [activeTab, setActiveTab] = useState<TabId>('links');
  const [prodSearch, setProdSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | 'paid' | 'pending'>('all');

  // Product Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [title, setTitle] = useState('');
  const [taglineEn, setTaglineEn] = useState('');
  const [tagline, setTagline] = useState('');
  const [badgeEn, setBadgeEn] = useState('');
  const [badge, setBadge] = useState('');
  const [price, setPrice] = useState('9.99');
  const [originalPrice, setOriginalPrice] = useState('29.99');
  const [stock, setStock] = useState('10');
  const [durationEn, setDurationEn] = useState('12 Months');
  const [duration, setDuration] = useState('سنة كاملة');
  const [category, setCategory] = useState<SubscriptionCategory>('design');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('invite_email');
  const [customOrderUrl, setCustomOrderUrl] = useState('');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url);
  const [featuresEnText, setFeaturesEnText] = useState('');
  const [accountsText, setAccountsText] = useState('');

  // Delete confirm modal
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Inventory batch
  const [selectedProdId, setSelectedProdId] = useState('');
  const [batchText, setBatchText] = useState('');
  const [batchMsg, setBatchMsg] = useState('');

  useEffect(() => {
    if (!selectedProdId && products.length > 0) {
      setSelectedProdId(products[0].id);
    }
  }, [products, selectedProdId]);

  // Settings / Appearance / Links form
  const [formSettings, setFormSettings] = useState<StoreSettings>(settings);
  const [savedToast, setSavedToast] = useState('');

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 2600);
  };

  const readFileAsDataUrl = (file: File, onLoad: (url: string) => void) => {
    if (file.size > 2 * 1024 * 1024) {
      alert(isAr ? 'حجم الصورة يجب أن يكون أقل من 2MB' : 'Image must be smaller than 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLoad(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const openAddModal = () => {
    setEditingId(null);
    setTitleEn('');
    setTitle('');
    setTaglineEn('');
    setTagline('');
    setBadgeEn('');
    setBadge('');
    setPrice('9.99');
    setOriginalPrice('29.99');
    setStock('10');
    setDurationEn('12 Months');
    setDuration('سنة كاملة');
    setCategory('design');
    setDeliveryMethod('invite_email');
    setCustomOrderUrl('');
    setImageUrl(IMAGE_PRESETS[0].url);
    setFeaturesEnText('Official activation\nInstant delivery\nFull-term warranty');
    setAccountsText('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingId(prod.id);
    setTitleEn(prod.titleEn);
    setTitle(prod.title);
    setTaglineEn(prod.taglineEn || '');
    setTagline(prod.tagline || '');
    setBadgeEn(prod.badgeEn || '');
    setBadge(prod.badge || '');
    setPrice(String(prod.price));
    setOriginalPrice(String(prod.originalPrice));
    setStock(String(prod.stock ?? 0));
    setDurationEn(prod.durationEn || prod.duration);
    setDuration(prod.duration);
    setCategory(prod.category);
    setDeliveryMethod(prod.deliveryMethod);
    setCustomOrderUrl(prod.customOrderUrl || '');
    setImageUrl(prod.imageUrl);
    setFeaturesEnText((prod.featuresEn || prod.features || []).join('\n'));
    setAccountsText((prod.accountsPool || []).map((a) => a.accountInfo).join('\n'));
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() && !title.trim()) return;

    const featuresEn = featuresEnText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const accountsPool = accountsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((accountInfo) => ({ accountInfo }));

    const parsedStock = Math.max(0, parseInt(stock, 10) || 0);
    const finalTitleEn = titleEn.trim() || title.trim();
    const finalTitle = title.trim() || titleEn.trim();

    if (editingId) {
      const existing = products.find((p) => p.id === editingId);
      if (existing) {
        updateProduct({
          ...existing,
          titleEn: finalTitleEn,
          title: finalTitle,
          taglineEn: taglineEn.trim() || tagline.trim(),
          tagline: tagline.trim() || taglineEn.trim(),
          badgeEn: badgeEn.trim() || undefined,
          badge: badge.trim() || badgeEn.trim() || undefined,
          price: Math.max(0, parseFloat(price) || 0),
          originalPrice: Math.max(0, parseFloat(originalPrice) || 0),
          stock: parsedStock,
          durationEn: durationEn.trim() || '12 Months',
          duration: duration.trim() || durationEn.trim() || 'سنة كاملة',
          category,
          deliveryMethod,
          customOrderUrl: customOrderUrl.trim() || undefined,
          imageUrl: imageUrl.trim() || existing.imageUrl,
          featuresEn,
          features: existing.features?.length ? existing.features : featuresEn,
          accountsPool,
        });
      }
      showToast(isAr ? 'تم تحديث المنتج' : 'Product updated');
    } else {
      addProduct({
        id: `sub-${Date.now()}`,
        titleEn: finalTitleEn,
        title: finalTitle,
        taglineEn: taglineEn.trim() || 'Official subscription, instant delivery',
        tagline: tagline.trim() || 'اشتراك رسمي بتسليم فوري',
        badgeEn: badgeEn.trim() || undefined,
        badge: badge.trim() || badgeEn.trim() || undefined,
        category,
        durationEn: durationEn.trim() || '12 Months',
        duration: duration.trim() || durationEn.trim() || 'سنة كاملة',
        price: Math.max(0, parseFloat(price) || 0),
        originalPrice: Math.max(0, parseFloat(originalPrice) || 0),
        stock: parsedStock,
        imageUrl: imageUrl.trim() || IMAGE_PRESETS[0].url,
        featuresEn,
        features: featuresEn,
        deliveryMethod,
        customOrderUrl: customOrderUrl.trim() || undefined,
        hidden: false,
        accountsPool,
      });
      showToast(isAr ? 'تمت إضافة المنتج' : 'Product added');
    }
    setIsModalOpen(false);
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProdId || !batchText.trim()) return;
    const lines = batchText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    addAccountsBatch(selectedProdId, lines);
    setBatchText('');
    setBatchMsg(isAr ? `تمت إضافة ${lines.length} عناصر` : `Added ${lines.length} items to stock`);
    setTimeout(() => setBatchMsg(''), 3000);
  };

  const handleSaveSettings = (nextSettings?: StoreSettings) => {
    const target = nextSettings || formSettings;
    saveSettings({
      ...target,
      ownerPin: target.ownerPin?.trim() || 'admin2026',
    });
    showToast(isAr ? 'تم حفظ التغييرات بنجاح' : 'Changes saved');
  };

  const handleExportCsv = () => {
    const header = ['Order #', 'Customer', 'Email', 'Total', 'Method', 'Status', 'Date'];
    const rows = orders.map((o) => [
      o.orderNumber,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.customerEmail,
      o.totalAmount.toFixed(2),
      o.paymentMethod,
      o.paymentStatus,
      new Date(o.createdAt).toISOString(),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Analytics
  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const availableCount = products.filter((p) => (p.stock || 0) > 0).length;
  const activeProductsCount = products.filter((p) => !p.hidden).length;

  const filteredProducts = products.filter((p) => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return true;
    return p.titleEn.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
  });

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilter === 'all' || o.paymentStatus === orderFilter;
    if (!matchesStatus) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q)
    );
  });

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendra-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(isAr ? 'تم تحميل النسخة الاحتياطية' : 'Backup downloaded');
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = importBackupJson(reader.result);
        showToast(
          ok
            ? isAr ? 'تمت استعادة البيانات' : 'Backup restored'
            : isAr ? 'ملف غير صالح' : 'Invalid backup file'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!authReady) return <div className="min-h-screen bg-[#07080D]" />;

  // LOGIN GATE
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-[#07080D] flex flex-col justify-between">
        <header className="max-w-6xl mx-auto w-full px-5 h-16 flex justify-between items-center">
          <Link href="/">
            <StoreLogo
              name={settings.storeName}
              nameEn={settings.storeNameEn}
              logoImageUrl={settings.logoImageUrl}
              accentColor={settings.accentColor}
              lang={lang}
              size="sm"
            />
          </Link>
          <button
            type="button"
            onClick={toggleLanguage}
            className="h-8 px-3 rounded-xl border border-white/10 bg-white/[0.04] text-[11px] font-semibold text-zinc-200"
          >
            {isAr ? 'EN' : 'AR'}
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0E101B] border border-white/10 rounded-3xl p-7 shadow-2xl anim-scale-in">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4 border border-white/15"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-white tracking-[-0.02em]">
              {isAr ? 'لوحة المالك' : 'Owner console'}
            </h1>
            <p className="text-[12.5px] text-zinc-400 mt-1 mb-6">
              {isAr ? 'أدخل رمز المرور للمتابعة.' : 'Enter your passcode to continue.'}
            </p>

            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••••"
                  autoFocus
                  className={`${inputCls} font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className={`absolute top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white ${
                    isAr ? 'left-3' : 'right-3'
                  }`}
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {pinError && (
                <p className="text-[12px] font-medium text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {pinError}
                </p>
              )}

              <button type="submit" className="btn-accent w-full h-10 rounded-xl text-[13px] font-semibold">
                {isAr ? 'دخول' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>

        <footer className="py-5 text-center text-[11px] text-zinc-600">
          {settings.storeNameEn} · Private Console
        </footer>
      </div>
    );
  }

  const contentInput =
    'w-full h-10 px-3 bg-white/[0.04] border border-white/10 focus:border-[#7C5CFF] rounded-xl text-[13px] text-zinc-100 placeholder-zinc-500 outline-none transition-colors';
  const contentArea =
    'w-full px-3 py-2 bg-white/[0.04] border border-white/10 focus:border-[#7C5CFF] rounded-xl text-[13px] text-zinc-100 placeholder-zinc-500 outline-none transition-colors resize-y min-h-[64px]';

  const updWarranty = (i: number, patch: Partial<WarrantyItem>) => {
    const list = [...formSettings.warrantyItems];
    list[i] = { ...list[i], ...patch };
    setFormSettings({ ...formSettings, warrantyItems: list });
  };
  const updFaq = (i: number, patch: Partial<FaqItem>) => {
    const list = [...formSettings.faqItems];
    list[i] = { ...list[i], ...patch };
    setFormSettings({ ...formSettings, faqItems: list });
  };

  const navItems: { id: TabId; label: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'links', label: isAr ? 'روابط الأزرار والتواصل' : 'Buttons & Links', Icon: Link2 },
    { id: 'overview', label: isAr ? 'نظرة عامة' : 'Overview', Icon: BarChart3 },
    { id: 'products', label: isAr ? 'المنتجات' : 'Products', Icon: Package },
    { id: 'inventory', label: isAr ? 'المخزون' : 'Inventory', Icon: KeyRound },
    { id: 'orders', label: isAr ? 'الطلبات' : 'Orders', Icon: ShoppingBag },
    { id: 'appearance', label: isAr ? 'المظهر' : 'Appearance', Icon: Palette },
    { id: 'content', label: isAr ? 'المحتوى والأقسام' : 'Content & sections', Icon: FileText },
    { id: 'settings', label: isAr ? 'الإعدادات' : 'Settings', Icon: Settings },
  ];

  const orderPlatformMeta =
    PLATFORM_OPTIONS.find((p) => p.id === formSettings.orderButtonPlatform) || PLATFORM_OPTIONS[0];
  const contactPlatformMeta =
    PLATFORM_OPTIONS.find((p) => p.id === formSettings.contactButtonPlatform) || PLATFORM_OPTIONS[0];

  return (
    <div className="min-h-screen bg-[#07080D] text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#07080D]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <StoreLogo
              name={settings.storeName}
              nameEn={settings.storeNameEn}
              logoImageUrl={settings.logoImageUrl}
              accentColor={settings.accentColor}
              lang={lang}
              size="sm"
            />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300 text-[10.5px] font-semibold uppercase tracking-wide">
              Console
            </span>
          </div>

          <div className="flex items-center gap-2">
            {savedToast && (
              <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11.5px] font-semibold anim-fade-in">
                <Check className="w-3 h-3" />
                {savedToast}
              </span>
            )}
            <button
              type="button"
              onClick={toggleLanguage}
              className="h-8 px-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-[11px] font-semibold text-zinc-200"
            >
              {isAr ? 'EN' : 'AR'}
            </button>
            <Link
              href="/"
              target="_blank"
              className="h-8 px-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 text-[11.5px] font-semibold flex items-center gap-1.5"
            >
              <span>{isAr ? 'المتجر' : 'Store'}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              onClick={handleLogout}
              className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-rose-500/15 hover:text-rose-400 text-zinc-300 text-[11.5px] font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'خروج' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'text-white shadow-lg'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                  }`}
                  style={
                    active
                      ? { backgroundColor: settings.accentColor || '#7C5CFF' }
                      : undefined
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.75} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 anim-fade-in">
          {/* BUTTONS & CONTACT LINKS TAB */}
          {activeTab === 'links' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                  {isAr ? 'التحكم بروابط الأزرار والتواصل' : 'Order Button & Contact Links'}
                </h1>
                <p className="text-[12.5px] text-zinc-400 mt-1">
                  {isAr
                    ? 'تحكم أين يذهب زر «اطلب» وزر التواصل العائم على اليمين (واتساب، تلغرام، إنستغرام أو أي رابط آخر).'
                    : 'Control where the Order button and floating right-side Contact button redirect.'}
                </p>
              </div>

              {/* Order Button Control Card */}
              <div className="surface-card p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-white">
                      {isAr ? 'زر الطلب في المنتجات (Order Button)' : 'Product Order Button'}
                    </h2>
                    <p className="text-[12px] text-zinc-400 mt-0.5">
                      {isAr ? 'اختر بين التحويل لرابط خارجي أو إتمام الطلب داخل المتجر.' : 'Redirect externally or use in-store checkout.'}
                    </p>
                  </div>
                </div>

                {/* Mode Switch */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  {(
                    [
                      { id: 'external', label: isAr ? 'تحويل لرابط (واتساب / تلغرام...)' : 'External Link' },
                      { id: 'checkout', label: isAr ? 'السلة والدفع داخل المتجر' : 'In-store Checkout' },
                    ] as { id: OrderButtonMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormSettings({ ...formSettings, orderButtonMode: opt.id })}
                      className={`py-2 px-3 rounded-lg text-[12px] font-semibold transition-all ${
                        formSettings.orderButtonMode === opt.id
                          ? 'bg-white text-[#07080D]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {formSettings.orderButtonMode === 'external' && (
                  <div className="space-y-4">
                    {/* Platform Preset Buttons */}
                    <div>
                      <label className="block text-[12px] font-semibold text-zinc-300 mb-2">
                        {isAr ? 'المنصة' : 'Platform'}
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PLATFORM_OPTIONS.map(({ id, labelAr, labelEn, Icon }) => {
                          const active = formSettings.orderButtonPlatform === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() =>
                                setFormSettings({
                                  ...formSettings,
                                  orderButtonPlatform: id,
                                  orderButtonLabelAr:
                                    id === 'whatsapp'
                                      ? 'اطلب عبر واتساب'
                                      : id === 'telegram'
                                      ? 'اطلب عبر تلغرام'
                                      : id === 'instagram'
                                      ? 'اطلب عبر إنستغرام'
                                      : 'اطلب الآن',
                                  orderButtonLabelEn:
                                    id === 'whatsapp'
                                      ? 'Order on WhatsApp'
                                      : id === 'telegram'
                                      ? 'Order on Telegram'
                                      : id === 'instagram'
                                      ? 'Order on Instagram'
                                      : 'Order now',
                                })
                              }
                              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-[12px] font-semibold transition-all ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{isAr ? labelAr : labelEn}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                        {isAr ? 'الرابط أو رقم واتساب / يوزر تلغرام' : 'Destination URL or handle'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={formSettings.orderButtonUrl}
                        onChange={(e) =>
                          setFormSettings({ ...formSettings, orderButtonUrl: e.target.value })
                        }
                        placeholder={orderPlatformMeta.placeholder}
                        className={`${inputCls} font-mono`}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-semibold text-zinc-300 mb-1">
                          {isAr ? 'نص الزر (عربي)' : 'Button text (AR)'}
                        </label>
                        <input
                          type="text"
                          value={formSettings.orderButtonLabelAr}
                          onChange={(e) =>
                            setFormSettings({ ...formSettings, orderButtonLabelAr: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-zinc-300 mb-1">
                          {isAr ? 'نص الزر (إنجليزي)' : 'Button text (EN)'}
                        </label>
                        <input
                          type="text"
                          value={formSettings.orderButtonLabelEn}
                          onChange={(e) =>
                            setFormSettings({ ...formSettings, orderButtonLabelEn: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] cursor-pointer text-[12.5px] text-zinc-200">
                      <input
                        type="checkbox"
                        checked={formSettings.includeProductInRedirect}
                        onChange={(e) =>
                          setFormSettings({
                            ...formSettings,
                            includeProductInRedirect: e.target.checked,
                          })
                        }
                        className="accent-[#7C5CFF]"
                      />
                      <span>
                        {isAr
                          ? 'إرفاق اسم المنتج والمدة والسعر تلقائياً في رسالة واتساب'
                          : 'Auto-include product name, duration & price in WhatsApp message'}
                      </span>
                    </label>
                  </div>
                )}
              </div>

              {/* Floating Right-Side Contact Button Card */}
              <div className="surface-card p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-white">
                      {isAr ? 'زر التواصل العائم على اليمين' : 'Floating Contact Button (Right)'}
                    </h2>
                    <p className="text-[12px] text-zinc-400 mt-0.5">
                      {isAr ? 'يظهر أسفل يمين الصفحة في جميع الصفحات.' : 'Shown fixed at bottom-right across the store.'}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[12px] font-semibold">
                    <input
                      type="checkbox"
                      checked={formSettings.showContactButton}
                      onChange={(e) =>
                        setFormSettings({ ...formSettings, showContactButton: e.target.checked })
                      }
                      className="accent-[#7C5CFF]"
                    />
                    <span className={formSettings.showContactButton ? 'text-emerald-400' : 'text-zinc-500'}>
                      {formSettings.showContactButton ? (isAr ? 'مفعّل' : 'On') : isAr ? 'مخفي' : 'Off'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PLATFORM_OPTIONS.map(({ id, labelAr, labelEn, Icon }) => {
                    const active = formSettings.contactButtonPlatform === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setFormSettings({ ...formSettings, contactButtonPlatform: id })
                        }
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-[12px] font-semibold transition-all ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{isAr ? labelAr : labelEn}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'رابط زر التواصل' : 'Contact button link'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formSettings.contactButtonUrl}
                    onChange={(e) =>
                      setFormSettings({ ...formSettings, contactButtonUrl: e.target.value })
                    }
                    placeholder={contactPlatformMeta.placeholder}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">
                      {isAr ? 'النص عند التمرير (عربي)' : 'Hover label (AR)'}
                    </label>
                    <input
                      type="text"
                      value={formSettings.contactButtonLabelAr}
                      onChange={(e) =>
                        setFormSettings({ ...formSettings, contactButtonLabelAr: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">
                      {isAr ? 'النص عند التمرير (إنجليزي)' : 'Hover label (EN)'}
                    </label>
                    <input
                      type="text"
                      value={formSettings.contactButtonLabelEn}
                      onChange={(e) =>
                        setFormSettings({ ...formSettings, contactButtonLabelEn: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSaveSettings()}
                className="btn-accent w-full h-11 rounded-xl text-[13.5px] font-semibold"
              >
                {isAr ? 'حفظ الروابط وتطبيقها فوراً' : 'Save & apply links'}
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                  {isAr ? 'نظرة عامة' : 'Overview'}
                </h1>
                <p className="text-[12.5px] text-zinc-400 mt-0.5">
                  {isAr ? 'ملخص سريع لحالة المتجر والمنتجات.' : 'Quick store snapshot.'}
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="surface-card p-4">
                  <span className="text-[11.5px] font-medium text-zinc-400">
                    {isAr ? 'الإيرادات' : 'Revenue'}
                  </span>
                  <div className="text-2xl font-bold text-white tabular-nums mt-1">
                    {settings.currency}{totalRevenue.toFixed(2)}
                  </div>
                </div>
                <div className="surface-card p-4">
                  <span className="text-[11.5px] font-medium text-zinc-400">
                    {isAr ? 'الطلبات' : 'Orders'}
                  </span>
                  <div className="text-2xl font-bold text-white tabular-nums mt-1">{orders.length}</div>
                </div>
                <div className="surface-card p-4">
                  <span className="text-[11.5px] font-medium text-zinc-400">
                    {isAr ? 'المنتجات الظاهرة' : 'Live products'}
                  </span>
                  <div className="text-2xl font-bold text-white tabular-nums mt-1">
                    {activeProductsCount}
                    <span className="text-[12px] font-medium text-zinc-500"> / {products.length}</span>
                  </div>
                </div>
                <div className="surface-card p-4">
                  <span className="text-[11.5px] font-medium text-zinc-400">
                    {isAr ? 'المتوفر حالياً' : 'Available'}
                  </span>
                  <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                    {availableCount}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                    {isAr ? 'المنتجات' : 'Products'}
                  </h1>
                  <p className="text-[12.5px] text-zinc-400">
                    {isAr
                      ? 'في المتجر يظهر للعميل فقط (متوفر / غير متوفر) بدون الكمية.'
                      : 'Storefront shows Available / Unavailable only.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-52">
                    <Search className={`w-3.5 h-3.5 text-zinc-500 absolute top-1/2 -translate-y-1/2 ${isAr ? 'right-3' : 'left-3'}`} />
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder={isAr ? 'بحث...' : 'Filter products...'}
                      className={`w-full py-2 bg-white/[0.04] border border-white/10 rounded-xl text-[12px] text-white outline-none focus:border-[var(--accent)] ${isAr ? 'pr-8 pl-3' : 'pl-8 pr-3'}`}
                    />
                  </div>
                  <button
                    onClick={openAddModal}
                    className="btn-accent h-9 px-3.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة منتج' : 'New product'}</span>
                  </button>
                </div>
              </div>

              <div className="surface-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className={`w-full text-[12.5px] ${isAr ? 'text-right' : 'text-left'}`}>
                    <thead className="bg-white/[0.03] border-b border-white/[0.08] text-zinc-400 text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'المنتج' : 'Product'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'السعر' : 'Price'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'التوفر' : 'Availability'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'الظهور' : 'Status'}</th>
                        <th className={`py-3 px-4 font-semibold ${isAr ? 'text-left' : 'text-right'}`}>
                          {isAr ? 'إجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredProducts.map((prod, idx) => {
                        const isAvailable = (prod.stock || 0) > 0;
                        return (
                          <tr key={prod.id} className="hover:bg-white/[0.03] transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.titleEn}
                                  className="w-12 h-8 rounded-lg object-cover bg-[#16192A] border border-white/10 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="font-semibold text-white truncate flex items-center gap-1.5">
                                    <span>{isAr ? prod.title : prod.titleEn}</span>
                                    {prod.featured && (
                                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[9.5px] font-bold">
                                        ★
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-zinc-400">
                                    {isAr ? prod.duration : prod.durationEn}
                                    {prod.customOrderUrl && (
                                      <span className="mx-1.5 text-cyan-400">· {isAr ? 'رابط خاص' : 'Custom link'}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="inline-flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1">
                                <span className="text-[11px] text-zinc-400">{settings.currency}</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  defaultValue={prod.price}
                                  onBlur={(e) => {
                                    const next = Math.max(0, parseFloat(e.target.value) || 0);
                                    if (next !== prod.price) {
                                      updateProduct({ ...prod, price: next });
                                      showToast(isAr ? 'تم تحديث السعر' : 'Price updated');
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                                  }}
                                  className="w-14 bg-transparent text-[12px] tabular-nums font-semibold text-white outline-none"
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct({ ...prod, stock: isAvailable ? 0 : 10 })
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                                  isAvailable
                                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20'
                                    : 'bg-rose-500/10 border-rose-500/25 text-rose-400 hover:bg-rose-500/20'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isAvailable ? 'bg-emerald-400' : 'bg-rose-500'
                                  }`}
                                />
                                {isAvailable
                                  ? isAr ? 'متوفر' : 'Available'
                                  : isAr ? 'غير متوفر' : 'Unavailable'}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => toggleProductVisibility(prod.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  prod.hidden
                                    ? 'bg-white/[0.06] text-zinc-400'
                                    : 'bg-indigo-500/15 text-indigo-300'
                                }`}
                              >
                                {prod.hidden ? (isAr ? 'مخفي' : 'Hidden') : isAr ? 'ظاهر' : 'Live'}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <div className={`flex items-center gap-0.5 ${isAr ? 'justify-start' : 'justify-end'}`}>
                                <button
                                  type="button"
                                  onClick={() => toggleProductFeatured(prod.id)}
                                  className={`p-1.5 rounded-lg hover:bg-amber-500/10 ${
                                    prod.featured ? 'text-amber-400' : 'text-zinc-500 hover:text-amber-400'
                                  }`}
                                >
                                  <Star className={`w-3.5 h-3.5 ${prod.featured ? 'fill-amber-400' : ''}`} />
                                </button>
                                {!prodSearch.trim() && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => moveProduct(prod.id, 'up')}
                                      className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-white disabled:opacity-25"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === filteredProducts.length - 1}
                                      onClick={() => moveProduct(prod.id, 'down')}
                                      className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-white disabled:opacity-25"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => duplicateProduct(prod.id)}
                                  className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(prod)}
                                  className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setProductToDelete(prod)}
                                  className="p-1.5 rounded-lg hover:bg-rose-500/15 text-zinc-400 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="max-w-xl space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                  {isAr ? 'تزويد المخزون' : 'Inventory refill'}
                </h1>
                <p className="text-[12.5px] text-zinc-400 mt-0.5">
                  {isAr
                    ? 'الصق الحسابات أو الروابط (سطر لكل عنصر).'
                    : 'Paste accounts, invite URLs, or codes (one per line).'}
                </p>
              </div>

              <form onSubmit={handleBatchSubmit} className="surface-card p-5 space-y-4">
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'المنتج' : 'Product'}
                  </label>
                  <select
                    value={selectedProdId}
                    onChange={(e) => setSelectedProdId(e.target.value)}
                    className={inputCls}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {isAr ? p.title : p.titleEn} ({p.stock > 0 ? (isAr ? 'متوفر' : 'Available') : isAr ? 'غير متوفر' : 'Unavailable'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'العناصر' : 'Credentials / links'}
                  </label>
                  <textarea
                    rows={7}
                    value={batchText}
                    onChange={(e) => setBatchText(e.target.value)}
                    placeholder={'https://canva.com/brand/join?token=...\nuser@domain.com : Password123'}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                {batchMsg && (
                  <p className="text-[12px] font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    {batchMsg}
                  </p>
                )}

                <button type="submit" className="btn-accent w-full h-10 rounded-xl text-[12.5px] font-semibold">
                  {isAr ? 'إضافة إلى المخزون' : 'Add to stock'}
                </button>
              </form>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                    {isAr ? 'الطلبات' : 'Orders'}
                  </h1>
                  <p className="text-[12.5px] text-zinc-400">{orders.length} {isAr ? 'طلب' : 'total'}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-white/[0.04] border border-white/[0.08] p-0.5 rounded-xl text-[11.5px] font-semibold">
                    {(['all', 'paid', 'pending'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderFilter(status)}
                        className={`px-2.5 py-1 rounded-lg transition-all ${
                          orderFilter === status ? 'bg-white text-[#07080D]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {status === 'all' ? (isAr ? 'الكل' : 'All') : status === 'paid' ? (isAr ? 'مكتمل' : 'Paid') : isAr ? 'معلق' : 'Pending'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={isAr ? 'بحث...' : 'Search...'}
                    className="py-2 px-3 bg-white/[0.04] border border-white/10 rounded-xl text-[12px] text-white outline-none w-40"
                  />
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 text-[12px] font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(isAr ? 'حذف جميع الطلبات؟' : 'Clear all orders?')) clearAllOrders();
                      }}
                      className="h-9 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-[12px] font-semibold"
                    >
                      {isAr ? 'مسح' : 'Clear'}
                    </button>
                  )}
                </div>
              </div>

              <div className="surface-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className={`w-full text-[12.5px] ${isAr ? 'text-right' : 'text-left'}`}>
                    <thead className="bg-white/[0.03] border-b border-white/[0.08] text-zinc-400 text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'الطلب' : 'Order'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'العميل' : 'Customer'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'المبلغ' : 'Amount'}</th>
                        <th className="py-3 px-4 font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                        <th className="py-3 px-4"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-10 text-center text-zinc-500">
                            {isAr ? 'لا توجد طلبات' : 'No orders found'}
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-4 font-mono font-semibold text-white">{ord.orderNumber}</td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-white">{ord.customerName}</div>
                              <div className="text-[11px] text-zinc-400">{ord.customerEmail}</div>
                            </td>
                            <td className="py-3 px-4 tabular-nums font-semibold text-white">
                              {settings.currency}{ord.totalAmount.toFixed(2)}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => toggleOrderStatus(ord.id)}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  ord.paymentStatus === 'paid'
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-amber-500/15 text-amber-300'
                                }`}
                              >
                                {ord.paymentStatus === 'paid' ? (isAr ? 'مكتمل' : 'Paid') : isAr ? 'معلق' : 'Pending'}
                              </button>
                            </td>
                            <td className={`py-3 px-4 ${isAr ? 'text-left' : 'text-right'}`}>
                              <button
                                type="button"
                                onClick={() => deleteOrder(ord.id)}
                                className="p-1.5 rounded-lg hover:bg-rose-500/15 text-zinc-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* APPEARANCE */}
          {activeTab === 'appearance' && (
            <div className="max-w-2xl space-y-5">
              <div>
                <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                  {isAr ? 'تخصيص المظهر' : 'Appearance'}
                </h1>
                <p className="text-[12.5px] text-zinc-400 mt-0.5">
                  {isAr ? 'تحكم بالألوان، الخط، اللوغو، التخطيط وعناصر المتجر.' : 'Customize colors, fonts, logo, and layout.'}
                </p>
              </div>

              <div className="surface-card p-5 sm:p-6 space-y-6">
                {/* Brand Logo Upload */}
                <div className="space-y-2.5">
                  <label className="block text-[12px] font-semibold text-zinc-300">
                    {isAr ? 'شعار المتجر (Logo)' : 'Brand logo'}
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 rounded-2xl border border-white/10 bg-white/[0.03]">
                      <StoreLogo
                        name={formSettings.storeName}
                        nameEn={formSettings.storeNameEn}
                        tagline={formSettings.tagline}
                        taglineEn={formSettings.taglineEn}
                        logoImageUrl={formSettings.logoImageUrl}
                        accentColor={formSettings.accentColor}
                        lang={lang}
                        size="md"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="h-9 px-3.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-[12px] font-semibold text-white flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isAr ? 'رفع شعار' : 'Upload logo'}</span>
                      </button>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readFileAsDataUrl(file, (url) => {
                              setFormSettings({ ...formSettings, logoImageUrl: url });
                            });
                          }
                        }}
                      />
                      {formSettings.logoImageUrl && (
                        <button
                          type="button"
                          onClick={() => setFormSettings({ ...formSettings, logoImageUrl: '' })}
                          className="h-9 px-3 rounded-xl text-[12px] font-medium text-rose-400 hover:bg-rose-500/10"
                        >
                          {isAr ? 'استخدام الافتراضي' : 'Reset mark'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Accent Color */}
                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <label className="block text-[12px] font-semibold text-zinc-300">
                    {isAr ? 'لون الهوية الرئيسي' : 'Accent color'}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {ACCENT_PRESETS.map((c) => {
                      const active = formSettings.accentColor.toLowerCase() === c.hex.toLowerCase();
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => setFormSettings({ ...formSettings, accentColor: c.hex })}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-medium transition-all ${
                            active
                              ? 'border-white bg-white/10 text-white'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: c.hex }} />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                    <input
                      type="color"
                      value={formSettings.accentColor}
                      onChange={(e) => setFormSettings({ ...formSettings, accentColor: e.target.value })}
                      className="w-9 h-8 rounded-xl border border-white/15 p-0.5 cursor-pointer bg-transparent"
                    />
                  </div>
                </div>

                {/* Font, Grid & Radius */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/[0.08]">
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                      {isAr ? 'الخط' : 'Font family'}
                    </label>
                    <select
                      value={formSettings.fontFamily}
                      onChange={(e) => setFormSettings({ ...formSettings, fontFamily: e.target.value as FontChoice })}
                      className={inputCls}
                    >
                      <option value="jakarta">Plus Jakarta Sans</option>
                      <option value="inter">Inter</option>
                      <option value="dm">DM Sans</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                      {isAr ? 'أعمدة الشبكة' : 'Grid columns'}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[3, 4].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setFormSettings({ ...formSettings, gridCols: n as 3 | 4 })}
                          className={`py-2.5 rounded-xl border text-[12px] font-semibold ${
                            formSettings.gridCols === n
                              ? 'bg-white text-[#07080D] border-white'
                              : 'bg-white/[0.04] text-zinc-300 border-white/10'
                          }`}
                        >
                          {n} cols
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1.5">
                      {isAr ? 'حواف البطاقات' : 'Card corners'}
                    </label>
                    <select
                      value={formSettings.cardRadius}
                      onChange={(e) => setFormSettings({ ...formSettings, cardRadius: e.target.value as RadiusChoice })}
                      className={inputCls}
                    >
                      <option value="sharp">Sharp</option>
                      <option value="medium">Medium</option>
                      <option value="soft">Soft</option>
                    </select>
                  </div>
                </div>

                {/* Display Toggles */}
                <div className="pt-4 border-t border-white/[0.08]">
                  <span className="block text-[12px] font-semibold text-zinc-300 mb-2.5">
                    {isAr ? 'عناصر المتجر' : 'Visible elements'}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[12.5px]">
                    {[
                      { key: 'announcementActive', label: isAr ? 'الشريط العلوي' : 'Top banner' },
                      { key: 'showHero', label: isAr ? 'قسم الترحيب' : 'Hero section' },
                      { key: 'showMarquee', label: isAr ? 'شريط اللوغوهات' : 'Logo marquee' },
                      { key: 'showFeatured', label: isAr ? 'المنتج المميز' : 'Featured card' },
                      { key: 'showStock', label: isAr ? 'حالة التوفر' : 'Availability' },
                      { key: 'showDuration', label: isAr ? 'عرض المدة' : 'Duration tag' },
                      { key: 'showDiscount', label: isAr ? 'الخصم' : 'Discount' },
                      { key: 'showFooterSupport', label: isAr ? 'روابط الدعم' : 'Footer support' },
                    ].map(({ key, label }) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.03] cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean((formSettings as unknown as Record<string, unknown>)[key])}
                          onChange={(e) =>
                            setFormSettings({ ...formSettings, [key]: e.target.checked })
                          }
                          className="accent-[#7C5CFF]"
                        />
                        <span className="font-medium text-zinc-200">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveSettings()}
                  className="btn-accent w-full h-10 rounded-xl text-[13px] font-semibold"
                >
                  {isAr ? 'حفظ وتطبيق المظهر' : 'Save appearance'}
                </button>
              </div>
            </div>
          )}

          {/* CONTENT & SECTIONS */}
          {activeTab === 'content' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-lg font-bold text-white">{isAr ? 'المحتوى والأقسام' : 'Content & sections'}</h2>
                <p className="text-[12.5px] text-zinc-400 mt-1">
                  {isAr
                    ? 'تحكم في الأقسام الظاهرة في الصفحة الرئيسية، وفي نصوص الضمان والأسئلة الشائعة.'
                    : 'Control which homepage sections show, and edit the warranty and FAQ text.'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
                <span className="block text-[12px] font-semibold text-zinc-300">{isAr ? 'الأقسام الظاهرة' : 'Visible sections'}</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[12.5px]">
                  {[
                    { key: 'showNetwork', label: isAr ? 'خلفية الشبكة المتحركة' : 'Animated network' },
                    { key: 'showLicenseCard', label: isAr ? 'بطاقة الترخيص' : 'License card' },
                    { key: 'showWarranty', label: isAr ? 'قسم الضمان' : 'Warranty section' },
                    { key: 'showFaq', label: isAr ? 'الأسئلة الشائعة' : 'FAQ section' },
                  ].map(({ key, label }) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.03] cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean((formSettings as unknown as Record<string, unknown>)[key])}
                        onChange={(e) => setFormSettings({ ...formSettings, [key]: e.target.checked })}
                        className="accent-[#7C5CFF]"
                      />
                      <span className="font-medium text-zinc-200">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
                <span className="block text-[12px] font-semibold text-zinc-300">{isAr ? 'بطاقة الترخيص (الهيرو)' : 'License card (hero)'}</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    value={formSettings.licenseCardTitle.ar}
                    onChange={(e) => setFormSettings({ ...formSettings, licenseCardTitle: { ...formSettings.licenseCardTitle, ar: e.target.value } })}
                    placeholder="اسم المنتج (عربي)"
                    className={contentInput}
                  />
                  <input
                    value={formSettings.licenseCardTitle.en}
                    onChange={(e) => setFormSettings({ ...formSettings, licenseCardTitle: { ...formSettings.licenseCardTitle, en: e.target.value } })}
                    placeholder="Product name (EN)"
                    className={contentInput}
                  />
                  <input
                    value={formSettings.licenseCardKey}
                    onChange={(e) => setFormSettings({ ...formSettings, licenseCardKey: e.target.value })}
                    placeholder="VNDR-••••-PASS"
                    dir="ltr"
                    className={`${contentInput} font-mono`}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-zinc-300">{isAr ? 'بنود الضمان' : 'Warranty points'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormSettings({
                        ...formSettings,
                        warrantyItems: [...formSettings.warrantyItems, { title: { ar: '', en: '' }, desc: { ar: '', en: '' } }],
                      })
                    }
                    className="px-3 h-8 rounded-lg border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-zinc-200 hover:bg-white/[0.08]"
                  >
                    {isAr ? '+ إضافة بند' : '+ Add point'}
                  </button>
                </div>
                {formSettings.warrantyItems.map((item, i) => (
                  <div key={i} className="rounded-xl border border-white/10 p-3 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input value={item.title.ar} onChange={(e) => updWarranty(i, { title: { ...item.title, ar: e.target.value } })} placeholder="العنوان (عربي)" className={contentInput} />
                      <input value={item.title.en} onChange={(e) => updWarranty(i, { title: { ...item.title, en: e.target.value } })} placeholder="Title (EN)" className={contentInput} />
                      <textarea value={item.desc.ar} onChange={(e) => updWarranty(i, { desc: { ...item.desc, ar: e.target.value } })} placeholder="الوصف (عربي)" className={contentArea} />
                      <textarea value={item.desc.en} onChange={(e) => updWarranty(i, { desc: { ...item.desc, en: e.target.value } })} placeholder="Description (EN)" className={contentArea} />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setFormSettings({ ...formSettings, warrantyItems: formSettings.warrantyItems.filter((_, k) => k !== i) })}
                        className="text-[12px] font-semibold text-rose-400 hover:text-rose-300"
                      >
                        {isAr ? 'حذف البند' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-zinc-300">{isAr ? 'الأسئلة الشائعة' : 'FAQ items'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormSettings({
                        ...formSettings,
                        faqItems: [...formSettings.faqItems, { q: { ar: '', en: '' }, a: { ar: '', en: '' } }],
                      })
                    }
                    className="px-3 h-8 rounded-lg border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-zinc-200 hover:bg-white/[0.08]"
                  >
                    {isAr ? '+ إضافة سؤال' : '+ Add question'}
                  </button>
                </div>
                {formSettings.faqItems.map((item, i) => (
                  <div key={i} className="rounded-xl border border-white/10 p-3 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input value={item.q.ar} onChange={(e) => updFaq(i, { q: { ...item.q, ar: e.target.value } })} placeholder="السؤال (عربي)" className={contentInput} />
                      <input value={item.q.en} onChange={(e) => updFaq(i, { q: { ...item.q, en: e.target.value } })} placeholder="Question (EN)" className={contentInput} />
                      <textarea value={item.a.ar} onChange={(e) => updFaq(i, { a: { ...item.a, ar: e.target.value } })} placeholder="الجواب (عربي)" className={contentArea} />
                      <textarea value={item.a.en} onChange={(e) => updFaq(i, { a: { ...item.a, en: e.target.value } })} placeholder="Answer (EN)" className={contentArea} />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setFormSettings({ ...formSettings, faqItems: formSettings.faqItems.filter((_, k) => k !== i) })}
                        className="text-[12px] font-semibold text-rose-400 hover:text-rose-300"
                      >
                        {isAr ? 'حذف السؤال' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleSaveSettings()}
                className="btn-accent w-full h-10 rounded-xl text-[13px] font-semibold"
              >
                {isAr ? 'حفظ المحتوى وتطبيقه' : 'Save content'}
              </button>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-5">
              <div>
                <h1 className="text-xl font-bold text-white tracking-[-0.02em]">
                  {isAr ? 'الإعدادات العامة' : 'Settings'}
                </h1>
              </div>

              <div className="surface-card p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Store name (EN)</label>
                    <input
                      type="text"
                      value={formSettings.storeNameEn}
                      onChange={(e) => setFormSettings({ ...formSettings, storeNameEn: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Store name (AR)</label>
                    <input
                      type="text"
                      value={formSettings.storeName}
                      onChange={(e) => setFormSettings({ ...formSettings, storeName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Currency</label>
                    <input
                      type="text"
                      value={formSettings.currency}
                      onChange={(e) => setFormSettings({ ...formSettings, currency: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Default language</label>
                    <select
                      value={formSettings.defaultLang}
                      onChange={(e) => setFormSettings({ ...formSettings, defaultLang: e.target.value as 'en' | 'ar' })}
                      className={inputCls}
                    >
                      <option value="ar">العربية (AR)</option>
                      <option value="en">English (EN)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Support email</label>
                    <input
                      type="email"
                      value={formSettings.supportEmail}
                      onChange={(e) => setFormSettings({ ...formSettings, supportEmail: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Owner passcode</label>
                    <input
                      type="text"
                      value={formSettings.ownerPin || ''}
                      onChange={(e) => setFormSettings({ ...formSettings, ownerPin: e.target.value })}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="h-9 px-3.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 text-[12px] font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تصدير نسخة' : 'Export backup'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 text-[12px] font-semibold flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'استيراد نسخة' : 'Import backup'}</span>
                  </button>
                  <input
                    ref={backupInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={handleRestoreBackup}
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSaveSettings()}
                    className="btn-accent flex-1 h-10 rounded-xl text-[12.5px] font-semibold"
                  >
                    {isAr ? 'حفظ الإعدادات' : 'Save settings'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(isAr ? 'إعادة ضبط المتجر بالكامل؟' : 'Reset store to default data?')) {
                        resetToDemo();
                      }
                    }}
                    className="h-10 px-4 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-zinc-300 text-[12px] font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0E101B] border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto anim-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white tracking-[-0.02em] mb-4">
              {editingId ? (isAr ? 'تعديل المنتج' : 'Edit product') : isAr ? 'منتج جديد' : 'New product'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              {/* Image Picker */}
              <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/[0.08] space-y-2.5">
                <label className="block text-[12px] font-semibold text-zinc-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{isAr ? 'صورة المنتج' : 'Product image'}</span>
                </label>

                <div className="flex items-center gap-3">
                  <div className="w-20 h-14 rounded-xl overflow-hidden bg-[#16192A] border border-white/10 shrink-0">
                    {imageUrl && <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />}
                  </div>

                  <div className="flex-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-1.5 px-3 rounded-xl bg-white/[0.06] border border-white/10 hover:bg-white/[0.12] text-zinc-200 text-[12px] font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isAr ? 'رفع من الجهاز' : 'Upload from device'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) readFileAsDataUrl(file, setImageUrl);
                      }}
                    />
                    <input
                      type="text"
                      value={imageUrl.startsWith('data:') ? '' : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 bg-black/30 border border-white/10 rounded-lg text-[11px] font-mono text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Title (EN) *</label>
                  <input type="text" required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Title (AR)</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Price *</label>
                  <input type="number" step="0.01" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Old price</label>
                  <input type="number" step="0.01" min="0" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">{isAr ? 'التوفر' : 'Status'}</label>
                  <select
                    value={Number(stock) > 0 ? '10' : '0'}
                    onChange={(e) => setStock(e.target.value)}
                    className={inputCls}
                  >
                    <option value="10">{isAr ? 'متوفر' : 'Available'}</option>
                    <option value="0">{isAr ? 'غير متوفر' : 'Unavailable'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-cyan-300 mb-1">
                  {isAr ? 'رابط خاص لزر الطلب لهذا المنتج (اختياري)' : 'Custom order button URL (optional override)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={customOrderUrl}
                  onChange={(e) => setCustomOrderUrl(e.target.value)}
                  placeholder="https://wa.me/... أو https://t.me/..."
                  className={`${inputCls} font-mono`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Duration</label>
                  <input type="text" value={durationEn} onChange={(e) => setDurationEn(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-300 mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as SubscriptionCategory)} className={inputCls}>
                    {CATEGORY_ORDER.map((id) => (
                      <option key={id} value={id}>{CATEGORY_LABELS[id].en}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[12.5px] font-semibold text-zinc-400 hover:bg-white/[0.08]"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="btn-accent px-5 py-2 rounded-xl text-[12.5px] font-semibold">
                  {editingId ? (isAr ? 'حفظ' : 'Save changes') : isAr ? 'إضافة' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md anim-fade-in"
          onClick={() => setProductToDelete(null)}
        >
          <div
            className="w-full max-w-xs bg-[#0E101B] border border-white/10 rounded-2xl p-5 text-center shadow-2xl anim-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-bold text-white mb-1">
              {isAr ? 'حذف المنتج؟' : 'Delete product?'}
            </h3>
            <p className="text-[12px] text-zinc-400 mb-5 truncate">{productToDelete.titleEn}</p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.08] text-[12px] font-semibold text-zinc-200"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                  showToast(isAr ? 'تم الحذف' : 'Product deleted');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-[12px] font-semibold text-white"
              >
                {isAr ? 'حذف' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
