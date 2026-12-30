'use client';

import { useState, useEffect } from 'react';
import { Product, CartItem, Order, OrderDeliveredItem, StoreSettings, UserAccount } from './types';
import { INITIAL_PRODUCTS, INITIAL_SETTINGS } from './data';

const PRODUCTS_STORAGE_KEY = 'vendra_products_v5';
const CART_STORAGE_KEY = 'vendra_cart_v5';
const ORDERS_STORAGE_KEY = 'vendra_orders_v5';
const SETTINGS_STORAGE_KEY = 'vendra_settings_v6';
const OLD_SETTINGS_KEY = 'vendra_settings_v5';
const LANG_STORAGE_KEY = 'vendra_lang_v5';
const USERS_STORAGE_KEY = 'vendra_users_v1';
const CURRENT_USER_KEY = 'vendra_current_user_v1';

interface StoredUser extends UserAccount {
  passwordHash: string;
}

function normalizeUrl(raw: string, platform?: string): string {
  const value = (raw || '').trim();
  if (!value) return '';
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  if (platform === 'whatsapp') {
    const digits = value.replace(/[^0-9]/g, '');
    return digits ? `https://wa.me/${digits}` : '';
  }
  if (platform === 'telegram') {
    const handle = value.replace(/^@/, '').replace(/\s+/g, '');
    return handle ? `https://t.me/${handle}` : '';
  }
  if (platform === 'instagram') {
    const handle = value.replace(/^@/, '').replace(/\s+/g, '');
    return handle ? `https://instagram.com/${handle}` : '';
  }
  return `https://${value}`;
}

export function buildOrderRedirectUrl(
  settings: StoreSettings,
  product: Product | undefined,
  lang: 'en' | 'ar',
  quantity = 1
): string | null {
  if (product?.customOrderUrl?.trim()) {
    return normalizeUrl(product.customOrderUrl.trim());
  }
  if (settings.orderButtonMode !== 'external') return null;

  const base = normalizeUrl(settings.orderButtonUrl || settings.whatsappContact, settings.orderButtonPlatform);
  if (!base) return null;

  if (!settings.includeProductInRedirect || !product) return base;

  const title = lang === 'ar' ? product.title : product.titleEn;
  const duration = lang === 'ar' ? product.duration : product.durationEn;
  const total = (product.price * quantity).toFixed(2);
  const currency = settings.currency || '$';
  const msg =
    lang === 'ar'
      ? `مرحباً، أريد طلب: ${title} (${duration}) × ${quantity} — السعر: ${currency}${total}`
      : `Hi, I'd like to order: ${title} (${duration}) × ${quantity} — Price: ${currency}${total}`;

  if (base.includes('wa.me/') || base.includes('api.whatsapp.com')) {
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}text=${encodeURIComponent(msg)}`;
  }

  return base;
}

export function buildContactUrl(settings: StoreSettings): string {
  const raw = settings.contactButtonUrl || settings.orderButtonUrl || settings.whatsappContact;
  const normalized = normalizeUrl(raw, settings.contactButtonPlatform);
  return normalized || 'https://wa.me/966500000000';
}

function simpleHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(124, 92, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function useDigitalStore() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [lang, setLang] = useState<'en' | 'ar'>('ar');
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const applyDocumentTheme = (currentSettings: StoreSettings, currentLang: 'en' | 'ar') => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    root.lang = currentLang;

    const accent =
      !currentSettings.accentColor || currentSettings.accentColor.toUpperCase() === '#0A0A0B'
        ? '#7C5CFF'
        : currentSettings.accentColor;
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-glow', hexToRgba(accent, 0.32));
    root.style.setProperty('--accent-soft', hexToRgba(accent, 0.14));

    const radiusMap = {
      sharp: '10px',
      medium: '16px',
      soft: '22px',
    };
    root.style.setProperty('--card-radius', radiusMap[currentSettings.cardRadius || 'soft']);

    const fontMap = {
      jakarta: "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif",
      inter: "'Inter', 'IBM Plex Sans Arabic', system-ui, sans-serif",
      dm: "'DM Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif",
    };
    root.style.setProperty('--font-active', fontMap[currentSettings.fontFamily || 'jakarta']);
  };

  useEffect(() => {
    let loadedSettings = INITIAL_SETTINGS;
    let loadedLang: 'en' | 'ar' = 'ar';

    try {
      const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (storedSettings) {
        loadedSettings = { ...INITIAL_SETTINGS, ...JSON.parse(storedSettings) };
      } else {
        // Migrate non-visual fields from v5 while upgrading to dark luxury identity
        const oldRaw = localStorage.getItem(OLD_SETTINGS_KEY);
        if (oldRaw) {
          const old = JSON.parse(oldRaw);
          const wa = (old.whatsappContact || '+966500000000').replace(/[^0-9]/g, '');
          loadedSettings = {
            ...INITIAL_SETTINGS,
            storeName: old.storeName || INITIAL_SETTINGS.storeName,
            storeNameEn: old.storeNameEn || INITIAL_SETTINGS.storeNameEn,
            tagline: old.tagline || INITIAL_SETTINGS.tagline,
            taglineEn: old.taglineEn || INITIAL_SETTINGS.taglineEn,
            logoImageUrl: old.logoImageUrl || '',
            heroTitle: old.heroTitle || INITIAL_SETTINGS.heroTitle,
            heroTitleEn: old.heroTitleEn || INITIAL_SETTINGS.heroTitleEn,
            heroSubtitle: old.heroSubtitle || INITIAL_SETTINGS.heroSubtitle,
            heroSubtitleEn: old.heroSubtitleEn || INITIAL_SETTINGS.heroSubtitleEn,
            announcement: old.announcement || INITIAL_SETTINGS.announcement,
            announcementEn: old.announcementEn || INITIAL_SETTINGS.announcementEn,
            announcementUrl: old.announcementUrl || '',
            announcementActive: old.announcementActive ?? true,
            whatsappContact: old.whatsappContact || INITIAL_SETTINGS.whatsappContact,
            supportEmail: old.supportEmail || INITIAL_SETTINGS.supportEmail,
            currency: old.currency || '$',
            ownerPin: old.ownerPin || 'admin2026',
            orderButtonUrl: wa ? `https://wa.me/${wa}` : INITIAL_SETTINGS.orderButtonUrl,
            contactButtonUrl: wa ? `https://wa.me/${wa}` : INITIAL_SETTINGS.contactButtonUrl,
            accentColor:
              !old.accentColor || old.accentColor.toUpperCase() === '#0A0A0B'
                ? '#7C5CFF'
                : old.accentColor,
          };
        }
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(loadedSettings));
      }
      setSettings(loadedSettings);

      const storedLang = localStorage.getItem(LANG_STORAGE_KEY) as 'en' | 'ar' | null;
      loadedLang = storedLang === 'ar' || storedLang === 'en' ? storedLang : loadedSettings.defaultLang || 'ar';
      setLang(loadedLang);

      const storedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(INITIAL_PRODUCTS);
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      }

      const storedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }

      const storedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (storedOrders) {
        setOrders(JSON.parse(storedOrders));
      } else {
        const demoOrders: Order[] = [
          {
            id: 'ord-101',
            orderNumber: 'VN-48291',
            customerName: 'Daniel Park',
            customerEmail: 'daniel@example.com',
            totalAmount: 9.99,
            paymentMethod: 'Card',
            paymentStatus: 'paid',
            createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
            items: [
              {
                productId: 'sub-canva-pro',
                productTitle: 'Canva Pro',
                duration: '12 Months',
                quantity: 1,
                price: 9.99,
                deliveryMethod: 'invite_email',
                deliveredCredentials: ['https://www.canva.com/brand/join?token=INV-DEMO-9941'],
              },
            ],
          },
          {
            id: 'ord-102',
            orderNumber: 'VN-48240',
            customerName: 'Nadia Benali',
            customerEmail: 'nadia@example.com',
            totalAmount: 14.99,
            paymentMethod: 'Apple Pay',
            paymentStatus: 'paid',
            createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
            items: [
              {
                productId: 'sub-capcut-pro',
                productTitle: 'CapCut Pro',
                duration: '12 Months',
                quantity: 1,
                price: 14.99,
                deliveryMethod: 'account_credentials',
                deliveredCredentials: ['capcut-user@vendra.store : Pass@8812'],
              },
            ],
          },
        ];
        setOrders(demoOrders);
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(demoOrders));
      }

      const storedCurrentUser = localStorage.getItem(CURRENT_USER_KEY);
      if (storedCurrentUser) {
        setCurrentUser(JSON.parse(storedCurrentUser));
      }
    } catch (e) {
      console.error(e);
      setProducts(INITIAL_PRODUCTS);
    } finally {
      applyDocumentTheme(loadedSettings, loadedLang);
      setIsLoaded(true);
    }
  }, []);

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'ar' : 'en';
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {}
    applyDocumentTheme(settings, nextLang);
  };

  const setLanguage = (nextLang: 'en' | 'ar') => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {}
    applyDocumentTheme(settings, nextLang);
  };

  const saveSettings = (newSettings: StoreSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
    } catch (e) {
      console.error(e);
    }
    applyDocumentTheme(newSettings, lang);
  };

  const saveProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(newProducts));
    } catch (e) {
      console.error(e);
    }
  };

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
    } catch (e) {
      console.error(e);
    }
  };

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    } catch (e) {
      console.error(e);
    }
  };

  // USER AUTH (Demo client-side auth persisted in localStorage)
  const readUsers = (): StoredUser[] => {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const registerUser = (
    name: string,
    email: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    if (!cleanName || !cleanEmail || password.length < 6) {
      return {
        ok: false,
        error: lang === 'ar' ? 'يرجى إدخال جميع البيانات (كلمة المرور 6 أحرف على الأقل).' : 'Fill all fields (min 6 char password).',
      };
    }

    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        error: lang === 'ar' ? 'هذا البريد مسجل مسبقاً.' : 'An account with this email already exists.',
      };
    }

    const newUser: StoredUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      createdAt: new Date().toISOString(),
      passwordHash: simpleHash(password),
    };

    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([newUser, ...users]));
      const session: UserAccount = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt,
      };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));
      setCurrentUser(session);
    } catch {}

    return { ok: true };
  };

  const loginUser = (
    email: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    const users = readUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.passwordHash === simpleHash(password)
    );
    if (!match) {
      return {
        ok: false,
        error: lang === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password.',
      };
    }

    const session: UserAccount = {
      id: match.id,
      name: match.name,
      email: match.email,
      createdAt: match.createdAt,
    };
    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));
    } catch {}
    setCurrentUser(session);
    return { ok: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(CURRENT_USER_KEY);
    } catch {}
  };

  const addToCart = (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let updated: CartItem[];
    const maxStock = Math.max(1, product.stock || 1);
    if (existingIndex > -1) {
      updated = [...cart];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: Math.min(maxStock, updated[existingIndex].quantity + quantity),
      };
    } else {
      updated = [...cart, { product, quantity: Math.min(maxStock, quantity) }];
    }
    saveCart(updated);
  };

  const removeFromCart = (productId: string) => {
    saveCart(cart.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    saveCart(
      cart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => saveCart([]);

  const processCheckout = (
    customerName: string,
    customerEmail: string,
    paymentMethod: string,
    itemsToCheckout: CartItem[]
  ): Order => {
    const currentProducts = [...products];
    const deliveredItems: OrderDeliveredItem[] = [];

    for (const item of itemsToCheckout) {
      const prodIndex = currentProducts.findIndex((p) => p.id === item.product.id);
      const credentialsForThisItem: string[] = [];

      if (prodIndex > -1) {
        const prod = currentProducts[prodIndex];
        const pool = [...(prod.accountsPool || [])];

        for (let i = 0; i < item.quantity; i++) {
          if (pool.length > 0) {
            credentialsForThisItem.push(pool.shift()!.accountInfo);
          } else if (prod.deliveryMethod === 'invite_email') {
            credentialsForThisItem.push(
              `https://${prod.id.replace('sub-', '')}.com/join/tok-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
            );
          } else if (prod.deliveryMethod === 'instant_code') {
            credentialsForThisItem.push(
              `CODE-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
            );
          } else {
            credentialsForThisItem.push(
              `user_${Math.floor(1000 + Math.random() * 9000)}@vendra.store : Pass@${Math.random().toString(36).substring(2, 8)}`
            );
          }
        }

        currentProducts[prodIndex] = {
          ...prod,
          stock: Math.max(0, (prod.stock || 0) - item.quantity),
          accountsPool: pool,
        };
      }

      deliveredItems.push({
        productId: item.product.id,
        productTitle: lang === 'en' ? item.product.titleEn : item.product.title,
        duration: lang === 'en' ? item.product.durationEn : item.product.duration,
        quantity: item.quantity,
        price: item.product.price,
        deliveryMethod: item.product.deliveryMethod,
        deliveredCredentials: credentialsForThisItem,
      });
    }

    const totalAmount = itemsToCheckout.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `VN-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName,
      customerEmail,
      items: deliveredItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      paymentMethod,
      paymentStatus: 'paid',
      createdAt: new Date().toISOString(),
    };

    saveProducts(currentProducts);
    saveOrders([newOrder, ...orders]);
    clearCart();

    return newOrder;
  };

  // ADMIN CRUD
  const addProduct = (newProduct: Product) => {
    saveProducts([newProduct, ...products]);
  };

  const updateProduct = (updatedProduct: Product) => {
    saveProducts(products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)));
  };

  const duplicateProduct = (productId: string) => {
    const source = products.find((p) => p.id === productId);
    if (!source) return;
    const copy: Product = {
      ...source,
      id: `sub-${Date.now()}`,
      title: `${source.title} (نسخة)`,
      titleEn: `${source.titleEn} (Copy)`,
      accountsPool: [...(source.accountsPool || [])],
    };
    saveProducts([copy, ...products]);
  };

  const toggleProductVisibility = (productId: string) => {
    saveProducts(
      products.map((p) => (p.id === productId ? { ...p, hidden: !p.hidden } : p))
    );
  };

  const toggleProductFeatured = (productId: string) => {
    saveProducts(
      products.map((p) => ({
        ...p,
        featured: p.id === productId ? !p.featured : false,
      }))
    );
  };

  const moveProduct = (productId: string, direction: 'up' | 'down') => {
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= products.length) return;
    const next = [...products];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    saveProducts(next);
  };

  const exportBackupJson = () => {
    return JSON.stringify(
      {
        version: 6,
        exportedAt: new Date().toISOString(),
        settings,
        products,
        orders,
      },
      null,
      2
    );
  };

  const importBackupJson = (raw: string): boolean => {
    try {
      const data = JSON.parse(raw);
      if (Array.isArray(data.products)) saveProducts(data.products);
      if (Array.isArray(data.orders)) saveOrders(data.orders);
      if (data.settings && typeof data.settings === 'object') {
        saveSettings({ ...INITIAL_SETTINGS, ...data.settings });
      }
      return true;
    } catch {
      return false;
    }
  };

  const deleteProduct = (productId: string) => {
    saveProducts(products.filter((p) => p.id !== productId));
  };

  const toggleOrderStatus = (orderId: string) => {
    saveOrders(
      orders.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: o.paymentStatus === 'paid' ? 'pending' : 'paid' }
          : o
      )
    );
  };

  const deleteOrder = (orderId: string) => {
    saveOrders(orders.filter((o) => o.id !== orderId));
  };

  const clearAllOrders = () => saveOrders([]);

  const addAccountsBatch = (productId: string, accounts: string[]) => {
    saveProducts(
      products.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            stock: (p.stock || 0) + accounts.length,
            accountsPool: [
              ...(p.accountsPool || []),
              ...accounts.map((accountInfo) => ({ accountInfo })),
            ],
          };
        }
        return p;
      })
    );
  };

  const resetToDemo = () => {
    try {
      localStorage.removeItem(PRODUCTS_STORAGE_KEY);
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(ORDERS_STORAGE_KEY);
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
      localStorage.removeItem(OLD_SETTINGS_KEY);
      localStorage.removeItem(LANG_STORAGE_KEY);
    } catch {}
    setProducts(INITIAL_PRODUCTS);
    setSettings(INITIAL_SETTINGS);
    setLang('ar');
    window.location.reload();
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return {
    isLoaded,
    lang,
    toggleLanguage,
    setLanguage,
    settings,
    saveSettings,
    products,
    cart,
    orders,
    cartTotal,
    cartCount,
    currentUser,
    registerUser,
    loginUser,
    logoutUser,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    processCheckout,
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
  };
}
