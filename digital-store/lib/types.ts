export interface Bilingual {
  ar: string;
  en: string;
}

export interface FaqItem {
  q: Bilingual;
  a: Bilingual;
}

export interface WarrantyItem {
  title: Bilingual;
  desc: Bilingual;
}

export type SubscriptionCategory = 'design' | 'video' | 'ai' | 'entertainment' | 'productivity';

export type DeliveryMethod = 'invite_email' | 'account_credentials' | 'instant_code';

export type FontChoice = 'jakarta' | 'inter' | 'dm';
export type RadiusChoice = 'sharp' | 'medium' | 'soft';
export type ContactPlatform = 'whatsapp' | 'telegram' | 'instagram' | 'custom';
export type OrderButtonMode = 'checkout' | 'external';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  storeNameEn: string;
  tagline: string;
  taglineEn: string;
  logoImageUrl?: string;
  heroTitle: string;
  heroTitleEn: string;
  heroSubtitle: string;
  heroSubtitleEn: string;
  announcement: string;
  announcementEn: string;
  announcementUrl?: string;
  announcementActive: boolean;
  whatsappContact: string;
  supportEmail: string;
  footerNote?: string;
  footerNoteEn?: string;
  currency: string;
  ownerPin?: string;
  defaultLang: 'en' | 'ar';
  // Configurable Order Button Redirect
  orderButtonMode: OrderButtonMode;
  orderButtonPlatform: ContactPlatform;
  orderButtonUrl: string;
  orderButtonLabelAr: string;
  orderButtonLabelEn: string;
  includeProductInRedirect: boolean;
  // Floating Contact Button (Right side)
  showContactButton: boolean;
  contactButtonPlatform: ContactPlatform;
  contactButtonUrl: string;
  contactButtonLabelAr: string;
  contactButtonLabelEn: string;
  // Appearance & Layout Controls
  accentColor: string;
  fontFamily: FontChoice;
  gridCols: 3 | 4;
  cardRadius: RadiusChoice;
  showHero: boolean;
  showMarquee: boolean;
  showFeatured: boolean;
  showStock: boolean;
  showDiscount: boolean;
  showDuration: boolean;
  showFooterSupport: boolean;
  // Homepage content & sections (editable from the admin panel)
  showNetwork: boolean;
  showLicenseCard: boolean;
  showWarranty: boolean;
  showFaq: boolean;
  licenseCardTitle: Bilingual;
  licenseCardKey: string;
  warrantyItems: WarrantyItem[];
  faqItems: FaqItem[];
}

export interface Product {
  id: string;
  title: string;
  titleEn: string;
  tagline: string;
  taglineEn: string;
  category: SubscriptionCategory;
  duration: string;
  durationEn: string;
  price: number;
  originalPrice: number;
  stock: number;
  imageUrl: string;
  badge?: string;
  badgeEn?: string;
  features: string[];
  featuresEn?: string[];
  deliveryMethod: DeliveryMethod;
  customOrderUrl?: string;
  hidden?: boolean;
  featured?: boolean;
  accountsPool: {
    accountInfo: string;
  }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderDeliveredItem {
  productId: string;
  productTitle: string;
  duration: string;
  quantity: number;
  price: number;
  deliveryMethod: DeliveryMethod;
  deliveredCredentials: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: OrderDeliveredItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending';
  createdAt: string;
}
