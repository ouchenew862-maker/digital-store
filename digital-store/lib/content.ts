/** Default bilingual copy for the trust sections. Admin edits override these. */
import type { Bilingual, FaqItem, WarrantyItem } from './types';

export type { Bilingual };

export const WARRANTY_POINTS: WarrantyItem[] = [
  {
    title: { ar: 'تسليم فوري', en: 'Instant delivery' },
    desc: { ar: 'يصلك الاشتراك مباشرة بعد تأكيد الطلب.', en: 'Your plan arrives right after the order is confirmed.' },
  },
  {
    title: { ar: 'ضمان طوال المدة', en: 'Full-term warranty' },
    desc: { ar: 'استبدال مجاني إذا توقف الاشتراك قبل انتهاء مدته.', en: 'Free replacement if the plan stops before its term ends.' },
  },
  {
    title: { ar: 'تجديد بسهولة', en: 'Easy renewal' },
    desc: { ar: 'اطلب باقة جديدة في أي وقت دون إعادة إدخال بياناتك.', en: 'Order a new plan anytime without re-entering your details.' },
  },
  {
    title: { ar: 'دعم مباشر', en: 'Direct support' },
    desc: { ar: 'فريقنا يرد عبر واتساب أو تلغرام طوال أيام الأسبوع.', en: 'Our team replies on WhatsApp or Telegram.' },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: { ar: 'كيف أستلم الاشتراك بعد الدفع؟', en: 'How do I receive my plan after payment?' },
    a: {
      ar: 'يظهر الاشتراك فوراً في صفحة النجاح، ونرسل نسخة إلى بريدك. إذا كان المنتج يحتاج دعوة، تصلك الدعوة على البريد الذي أدخلته.',
      en: 'Your plan appears on the success page and a copy is sent to your email. Plans that need an invite are sent to the address you provided.',
    },
  },
  {
    q: { ar: 'هل الاشتراكات أصلية؟', en: 'Are the plans genuine?' },
    a: {
      ar: 'نعم. نوفر كل اشتراك عبر حساب مفعّل أو دعوة رسمية حسب طبيعة المنتج.',
      en: 'Yes. Each plan is delivered through an activated account or an official invite, depending on the product.',
    },
  },
  {
    q: { ar: 'ماذا لو توقف الاشتراك قبل انتهاء المدة؟', en: 'What if a plan stops before it expires?' },
    a: {
      ar: 'تواصل معنا خلال مدة الضمان وسنستبدله مجاناً. الاستبدال يغطي المدة المتبقية.',
      en: 'Contact us during the warranty period and we will replace it for free. The replacement covers the remaining term.',
    },
  },
  {
    q: { ar: 'هل يمكنني التجديد بعد انتهاء الباقة؟', en: 'Can I renew after my plan ends?' },
    a: {
      ar: 'نعم، يمكنك طلب الباقة نفسها أو غيرها في أي وقت من المتجر.',
      en: 'Yes, you can order the same plan or another one anytime from the store.',
    },
  },
  {
    q: { ar: 'ما طرق الدفع المتاحة؟', en: 'Which payment methods are accepted?' },
    a: {
      ar: 'تظهر طرق الدفع المتاحة في صفحة الدفع قبل إتمام الطلب.',
      en: 'Available payment methods are shown on the checkout page before you confirm.',
    },
  },
  {
    q: { ar: 'كيف أتواصل مع الدعم؟', en: 'How do I reach support?' },
    a: {
      ar: 'من زر التواصل العائم على اليمين عبر واتساب أو تلغرام، أو عبر البريد الإلكتروني للمتجر.',
      en: 'Use the floating contact button on the side for WhatsApp or Telegram, or email the store.',
    },
  },
];
