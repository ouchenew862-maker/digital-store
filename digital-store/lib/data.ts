import { Product, StoreSettings } from './types';
import { WARRANTY_POINTS, FAQ_ITEMS } from './content';

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'فندرا',
  storeNameEn: 'Vendra',
  tagline: 'اشتراكات رقمية',
  taglineEn: 'Digital Goods',
  logoImageUrl: '',
  heroTitle: 'اشتراكات رقمية أصلية، تُسلّم فوراً.',
  heroTitleEn: 'Original digital subscriptions, delivered instantly.',
  heroSubtitle: 'أدوات التصميم والمونتاج والإنتاجية والترفيه بأفضل سعر وضمان كامل.',
  heroSubtitleEn: 'Design, video, productivity, and streaming plans at fair prices with full warranty.',
  announcement: 'خصم حصري على الباقات السنوية — تسليم فوري ومضمون.',
  announcementEn: 'Annual plans now available with instant delivery across all products.',
  announcementUrl: '',
  announcementActive: false,
  whatsappContact: '+966500000000',
  supportEmail: 'support@vendra.store',
  footerNote: 'جميع الاشتراكات أصلية ومضمونة طوال المدة.',
  footerNoteEn: 'Independent digital storefront. All plans carry full-term warranty.',
  currency: '$',
  ownerPin: 'admin2026',
  defaultLang: 'ar',
  // Configurable Order Button Redirect
  orderButtonMode: 'external',
  orderButtonPlatform: 'whatsapp',
  orderButtonUrl: 'https://wa.me/966500000000',
  orderButtonLabelAr: 'اطلب عبر واتساب',
  orderButtonLabelEn: 'Order on WhatsApp',
  includeProductInRedirect: true,
  // Floating Right-side Contact Button
  showContactButton: true,
  contactButtonPlatform: 'whatsapp',
  contactButtonUrl: 'https://wa.me/966500000000',
  contactButtonLabelAr: 'تواصل معنا',
  contactButtonLabelEn: 'Contact us',
  // Dark Luxury Visual Identity
  accentColor: '#7C5CFF',
  fontFamily: 'jakarta',
  gridCols: 4,
  cardRadius: 'soft',
  showHero: true,
  showMarquee: true,
  showFeatured: false,
  showStock: true,
  showDiscount: true,
  showDuration: true,
  showFooterSupport: true,
  showNetwork: true,
  showLicenseCard: true,
  showWarranty: true,
  showFaq: true,
  licenseCardTitle: { ar: 'كانفا برو', en: 'Canva Pro' },
  licenseCardKey: 'VNDR-••••-••••-PASS',
  warrantyItems: WARRANTY_POINTS,
  faqItems: FAQ_ITEMS,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'sub-canva-pro',
    title: 'كانفا برو',
    titleEn: 'Canva Pro',
    tagline: 'دعوة رسمية على بريدك الشخصي',
    taglineEn: 'Official invite to your personal email',
    category: 'design',
    duration: 'سنة كاملة',
    durationEn: '12 Months',
    price: 9.99,
    originalPrice: 49.99,
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=85',
    badge: 'الأكثر طلباً',
    badgeEn: 'Bestseller',
    features: [
      'تفعيل رسمي على بريدك الشخصي',
      'إزالة الخلفية والقوالب المدفوعة',
      'ضمان كامل المدة'
    ],
    featuresEn: [
      'Activates on your personal email',
      'Background remover & premium templates',
      'Full-term replacement warranty'
    ],
    deliveryMethod: 'invite_email',
    hidden: false,
    featured: true,
    accountsPool: [
      { accountInfo: 'https://www.canva.com/brand/join?token=INV-CNV-99214' },
      { accountInfo: 'https://www.canva.com/brand/join?token=INV-CNV-88310' }
    ]
  },
  {
    id: 'sub-capcut-pro',
    title: 'كاب كات برو',
    titleEn: 'CapCut Pro',
    tagline: 'حساب خاص للكمبيوتر والهاتف',
    taglineEn: 'Private account for desktop & mobile',
    category: 'video',
    duration: 'سنة كاملة',
    durationEn: '12 Months',
    price: 14.99,
    originalPrice: 79.99,
    stock: 18,
    imageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=85',
    badge: 'شائع',
    badgeEn: 'Popular',
    features: [
      'تصدير بدقة 4K بدون علامة مائية',
      'الترجمة التلقائية والفلاتر المدفوعة',
      'يعمل على Windows و macOS والهاتف'
    ],
    featuresEn: [
      '4K export without watermark',
      'Auto captions & pro effects included',
      'Works on Windows, macOS & mobile'
    ],
    deliveryMethod: 'account_credentials',
    hidden: false,
    accountsPool: [
      { accountInfo: 'capcut-pro-99@vendra.store : PassCap@8812' }
    ]
  },
  {
    id: 'sub-chatgpt-plus',
    title: 'شات جي بي تي بلس',
    titleEn: 'ChatGPT Plus',
    tagline: 'وصول كامل لأحدث النماذج',
    taglineEn: 'Full access to latest flagship models',
    category: 'ai',
    duration: 'شهر واحد',
    durationEn: '1 Month',
    price: 12.50,
    originalPrice: 20.00,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1000&q=85',
    features: [
      'أولوية الاستجابة وسرعة عالية',
      'إنشاء الصور وتحليل الملفات',
      'دعم البرمجة والبحث المتقدم'
    ],
    featuresEn: [
      'Priority speed & latest models',
      'Image generation & file analysis',
      'Advanced coding & deep research'
    ],
    deliveryMethod: 'account_credentials',
    hidden: false,
    accountsPool: [
      { accountInfo: 'plus-19@vendra.store : OpenAI@44921' }
    ]
  },
  {
    id: 'sub-youtube-premium',
    title: 'يوتيوب بريميوم',
    titleEn: 'YouTube Premium',
    tagline: 'بدون إعلانات مع YouTube Music',
    taglineEn: 'Ad-free video plus YouTube Music',
    category: 'entertainment',
    duration: '12 شهر',
    durationEn: '12 Months',
    price: 15.00,
    originalPrice: 85.00,
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1000&q=85',
    badge: 'أفضل قيمة',
    badgeEn: 'Best Value',
    features: [
      'تفعيل رسمي على حسابك الحالي',
      'تشغيل بالخلفية وتنزيل للمشاهدة دون إنترنت',
      'يشمل اشتراك YouTube Music'
    ],
    featuresEn: [
      'Activates on your existing account',
      'Background play & offline downloads',
      'Includes YouTube Music Premium'
    ],
    deliveryMethod: 'invite_email',
    hidden: false,
    accountsPool: [
      { accountInfo: 'https://families.google.com/join/yt-tok-99841' }
    ]
  },
  {
    id: 'sub-netflix-uhd',
    title: 'نتفليكس 4K',
    titleEn: 'Netflix 4K UHD',
    tagline: 'شاشة خاصة برمز PIN',
    taglineEn: 'Private screen with personal PIN',
    category: 'entertainment',
    duration: 'شهر واحد',
    durationEn: '1 Month',
    price: 4.50,
    originalPrice: 15.00,
    stock: 14,
    imageUrl: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=1000&q=85',
    features: [
      'ملف شخصي خاص محمي برقم سري',
      'بث بدقة 4K Ultra HD',
      'يعمل على التلفزيون الذكي والهاتف'
    ],
    featuresEn: [
      'Private profile locked with PIN',
      '4K Ultra HD streaming quality',
      'Smart TV, mobile & web supported'
    ],
    deliveryMethod: 'account_credentials',
    hidden: false,
    accountsPool: [
      { accountInfo: 'netflix-vip@vendra.store : NetPass@8842 | Profile 3 (PIN: 8842)' }
    ]
  },
  {
    id: 'sub-spotify-premium',
    title: 'سبوتيفاي بريميوم',
    titleEn: 'Spotify Premium',
    tagline: 'استماع دون إعلانات وتنزيل أوفلاين',
    taglineEn: 'Ad-free listening & offline mode',
    category: 'entertainment',
    duration: '12 شهر',
    durationEn: '12 Months',
    price: 11.99,
    originalPrice: 59.99,
    stock: 20,
    imageUrl: 'https://images.unsplash.com/photo-1614680376593-902f749f7ffc?auto=format&fit=crop&w=1000&q=85',
    features: [
      'تفعيل على حسابك الشخصي',
      'صوت عالي الجودة بدون إعلانات',
      'تنزيل قوائم التشغيل أوفلاين'
    ],
    featuresEn: [
      'Activated on your personal account',
      'High-bitrate audio with zero ads',
      'Download playlists for offline use'
    ],
    deliveryMethod: 'invite_email',
    hidden: false,
    accountsPool: [
      { accountInfo: 'https://www.spotify.com/family/join/sp-tok-99214' }
    ]
  },
  {
    id: 'sub-adobe-creative-cloud',
    title: 'أدوبي كرييتف كلاود',
    titleEn: 'Adobe Creative Cloud',
    tagline: 'جميع برامج أدوبي الرسمية',
    taglineEn: 'Complete All Apps official suite',
    category: 'design',
    duration: 'سنة كاملة',
    durationEn: '12 Months',
    price: 49.00,
    originalPrice: 299.00,
    stock: 8,
    imageUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=85',
    badge: 'للمحترفين',
    badgeEn: 'Pro Suite',
    features: [
      'Photoshop و Premiere و Illustrator والمزيد',
      'تحديثات رسمية عبر Creative Cloud',
      'مساحة سحابية 100GB'
    ],
    featuresEn: [
      'Photoshop, Premiere, Illustrator & 20+ apps',
      'Official Creative Cloud updates',
      '100GB cloud storage included'
    ],
    deliveryMethod: 'invite_email',
    hidden: false,
    accountsPool: [
      { accountInfo: 'https://adminconsole.adobe.com/invite/ADOBE-88102' }
    ]
  },
  {
    id: 'sub-telegram-premium',
    title: 'تيليجرام بريميوم',
    titleEn: 'Telegram Premium',
    tagline: 'ترقية رسمية عبر رابط هدية',
    taglineEn: 'Official upgrade via gift link',
    category: 'productivity',
    duration: 'سنة كاملة',
    durationEn: '12 Months',
    price: 24.00,
    originalPrice: 48.00,
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=85',
    features: [
      'رفع ملفات حتى 4GB وسرعة قصوى',
      'تحويل الرسائل الصوتية إلى نص',
      'رابط هدية مباشر بدون كلمة سر'
    ],
    featuresEn: [
      '4GB uploads & fastest download speeds',
      'Voice-to-text transcription',
      'Direct gift link — no password needed'
    ],
    deliveryMethod: 'instant_code',
    hidden: false,
    accountsPool: [
      { accountInfo: 'https://t.me/giftcode/TG-PREM-88941' }
    ]
  }
];
