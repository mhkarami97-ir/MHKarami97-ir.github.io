import type { Language } from '../i18n';
import { getProductById } from './products-en';

export type AppCategoryId =
  | 'tools'
  | 'health'
  | 'planning'
  | 'education'
  | 'culture'
  | 'finance'
  | 'travel'
  | 'home'
  | 'business'
  | 'other';

export interface AppCategoryDefinition {
  id: AppCategoryId;
  label: Record<Language, string>;
}

export const APP_CATEGORIES: AppCategoryDefinition[] = [
  {
    id: 'tools',
    label: { fa: 'ابزار و بهره‌وری', en: 'Tools & Productivity' },
  },
  { id: 'health', label: { fa: 'سلامت و ورزش', en: 'Health & Fitness' } },
  {
    id: 'planning',
    label: { fa: 'زمان و برنامه‌ریزی', en: 'Time & Planning' },
  },
  { id: 'education', label: { fa: 'آموزش', en: 'Learning' } },
  {
    id: 'culture',
    label: { fa: 'فرهنگ و سرگرمی', en: 'Culture & Entertainment' },
  },
  { id: 'finance', label: { fa: 'مالی و خرید', en: 'Finance & Shopping' } },
  { id: 'travel', label: { fa: 'سفر و گردشگری', en: 'Travel & Outdoors' } },
  { id: 'home', label: { fa: 'خانه و خودرو', en: 'Home & Auto' } },
  { id: 'business', label: { fa: 'کسب‌وکار', en: 'Business' } },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

export const APP_CATEGORY_MAP: Record<string, AppCategoryId> = {
  'mhk.webtools': 'tools',
  'mhk.task': 'tools',
  'mhk.checklist': 'tools',
  'mhk.habit': 'tools',
  'mhk.memory': 'tools',
  'mhk.ai.tools': 'tools',

  'mhk.sport': 'health',
  'mhk.period': 'health',
  'mhk.health': 'health',
  'mhk.f1': 'health',
  'mhk.motogp': 'health',

  'mhk.calender': 'planning',
  'mhk.zamaanak': 'planning',
  'mhk.hengam': 'planning',

  'mhk.school': 'education',
  'mhk.english': 'education',

  'mhk.ghazal': 'culture',
  'mhk.shekaste': 'culture',
  'mhk.movie': 'culture',
  'mhk.zoorvan': 'culture',

  'mhk.finance': 'finance',
  'mhk.nerkh': 'finance',
  'mhk.shirdalmarket': 'finance',
  'mhk.buy': 'finance',

  'mhk.chavooshan': 'travel',
  'mhk.safar': 'travel',
  'mhk.weather': 'travel',

  'mhk.molkrey': 'home',
  'mhk.service': 'home',

  'mhk.zolfdota': 'business',
  'mhk.dorgardoon': 'business',
  'crm.zamaanak': 'business',
};

export function getAppCategoryDefinition(
  id: AppCategoryId,
): AppCategoryDefinition {
  return (
    APP_CATEGORIES.find((category) => category.id === id) ??
    APP_CATEGORIES[APP_CATEGORIES.length - 1]
  );
}

export interface AppCatalogItem {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  icon: string;
  link: string;
  /** Direct store link (e.g. Cafe Bazaar) used by the quick-download action. */
  downloadUrl?: string;
  categoryId: AppCategoryId;
  tags: string[];
}

type AppLinkItem = {
  name: string;
  imageUrl: string;
  link: string;
};

/**
 * Builds the app listing strictly from the home-page apps section so the new
 * page never drifts from what is already shown on the home page.
 */
export function buildAppCatalog(
  items: AppLinkItem[],
  language: Language,
): AppCatalogItem[] {
  const seen = new Set<string>();
  const catalog: AppCatalogItem[] = [];

  for (const item of items) {
    const match = item.link.match(/\/p\/([^/?#]+)/i);
    if (!match) continue;

    const slug = decodeURIComponent(match[1]);
    const key = slug.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const product = getProductById(slug, language);
    catalog.push({
      id: product?.id || slug,
      slug,
      name: product?.name || item.name,
      title: product?.title || item.name,
      description: product?.shortDescription || '',
      icon: product?.icon || item.imageUrl,
      link: item.link,
      downloadUrl: product?.links.android,
      categoryId: APP_CATEGORY_MAP[key] ?? 'other',
      tags: product?.tags ?? [],
    });
  }

  return catalog;
}

/** Normalizes Persian/Arabic variants so search ignores ی/ي, ک/ك, diacritics and ZWNJ. */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064A\u0649]/g, 'ی')
    .replace(/\u0643/g, 'ک')
    .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
    .replace(/\u0629/g, 'ه')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[\u200c-\u200f\u202a-\u202e]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesAppSearch(
  app: AppCatalogItem,
  query: string,
  categoryLabel: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const haystack = normalizeSearchText(
    [app.name, app.title, app.description, categoryLabel, ...app.tags].join(
      ' ',
    ),
  );

  return normalizedQuery.split(' ').every((token) => haystack.includes(token));
}
