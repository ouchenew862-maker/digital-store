import type { SubscriptionCategory } from './types';

/**
 * Storefront category labels.
 *
 * To add a new category:
 *   1. Add its id to the `SubscriptionCategory` union in lib/types.ts
 *   2. Add its labels here (TypeScript will refuse the build until both are done)
 *   3. It appears automatically in the storefront tabs, in the order listed below.
 */
export const CATEGORY_LABELS: Record<SubscriptionCategory, { ar: string; en: string }> = {
  design: { ar: 'تصميم', en: 'Design' },
  video: { ar: 'مونتاج', en: 'Video' },
  ai: { ar: 'أدوات', en: 'Tools' },
  entertainment: { ar: 'ترفيه', en: 'Streaming' },
  productivity: { ar: 'إنتاجية', en: 'Productivity' },
};

export const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS) as SubscriptionCategory[];
