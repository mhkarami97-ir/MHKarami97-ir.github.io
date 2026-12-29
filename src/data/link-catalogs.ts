import type { Language } from '../i18n';
import { normalizeSearchText } from './apps-catalog';
import { getProductById } from './products-en';

export const LINK_CATALOG_KINDS = [
  'extensions',
  'software',
  'jetbrains',
  'nuget',
] as const;

export type LinkCatalogKind = (typeof LINK_CATALOG_KINDS)[number];

export type LinkCatalogBasePath =
  '/extensions' | '/software' | '/jetbrains' | '/nuget';

export interface LinkCatalogCategoryDefinition {
  id: string;
  label: Record<Language, string>;
}

export interface LinkCatalogConfig {
  kind: LinkCatalogKind;
  basePath: LinkCatalogBasePath;
  highlightParam: string;
  categories: LinkCatalogCategoryDefinition[];
  categoryMap: Record<string, string>;
}

export const EXTENSION_CATEGORIES: LinkCatalogCategoryDefinition[] = [
  {
    id: 'productivity',
    label: { fa: 'بهره‌وری و ابزارها', en: 'Productivity & Tools' },
  },
  {
    id: 'appearance',
    label: { fa: 'ظاهر و خوانایی', en: 'Appearance & Readability' },
  },
  { id: 'meetings', label: { fa: 'جلسات آنلاین', en: 'Online Meetings' } },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

const EXTENSION_CATEGORY_MAP: Record<string, string> = {
  'my-persian-dashboard': 'productivity',
  'easy-translate': 'productivity',
  'font-changer': 'appearance',
  'ai-meet': 'meetings',
};

export const SOFTWARE_CATEGORIES: LinkCatalogCategoryDefinition[] = [
  { id: 'utilities', label: { fa: 'ابزارهای کاربردی', en: 'Utilities' } },
  { id: 'system', label: { fa: 'پایش سیستم', en: 'System Monitoring' } },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

const SOFTWARE_CATEGORY_MAP: Record<string, string> = {
  keyflip: 'utilities',
  radpa: 'system',
};

export const JETBRAINS_CATEGORIES: LinkCatalogCategoryDefinition[] = [
  { id: 'rider', label: { fa: 'Rider', en: 'Rider' } },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

const JETBRAINS_CATEGORY_MAP: Record<string, string> = {
  'demystified-stack-trace-links': 'rider',
};

export const NUGET_CATEGORIES: LinkCatalogCategoryDefinition[] = [
  { id: 'caching', label: { fa: 'کش و حافظه', en: 'Caching & Memory' } },
  { id: 'text', label: { fa: 'پردازش متن', en: 'Text Processing' } },
  { id: 'performance', label: { fa: 'بهینه‌سازی عملکرد', en: 'Performance' } },
  {
    id: 'data-structures',
    label: { fa: 'ساختمان داده', en: 'Data Structures' },
  },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

const NUGET_CATEGORY_MAP: Record<string, string> = {
  easymulticachemanager: 'caching',
  easypersiannormalizer: 'text',
  easypool: 'performance',
  skiplist: 'data-structures',
};

export const LINK_CATALOGS: Record<LinkCatalogKind, LinkCatalogConfig> = {
  extensions: {
    kind: 'extensions',
    basePath: '/extensions',
    highlightParam: 'extension',
    categories: EXTENSION_CATEGORIES,
    categoryMap: EXTENSION_CATEGORY_MAP,
  },
  software: {
    kind: 'software',
    basePath: '/software',
    highlightParam: 'software',
    categories: SOFTWARE_CATEGORIES,
    categoryMap: SOFTWARE_CATEGORY_MAP,
  },
  jetbrains: {
    kind: 'jetbrains',
    basePath: '/jetbrains',
    highlightParam: 'jetbrains',
    categories: JETBRAINS_CATEGORIES,
    categoryMap: JETBRAINS_CATEGORY_MAP,
  },
  nuget: {
    kind: 'nuget',
    basePath: '/nuget',
    highlightParam: 'nuget',
    categories: NUGET_CATEGORIES,
    categoryMap: NUGET_CATEGORY_MAP,
  },
};

export interface LinkCatalogItem {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  icon: string;
  link: string;
  /** Direct store link (browser store, NuGet, GitHub releases, ...). */
  downloadUrl?: string;
  categoryId: string;
  tags: string[];
}

export type LinkCatalogSourceItem = {
  name: string;
  imageUrl: string;
  link: string;
};

/**
 * Builds a catalog strictly from the matching home-page section so new pages
 * never drift from what is already shown on the home page.
 */
export function buildLinkCatalog(
  items: LinkCatalogSourceItem[],
  language: Language,
  config: LinkCatalogConfig,
): LinkCatalogItem[] {
  const seen = new Set<string>();
  const catalog: LinkCatalogItem[] = [];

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
      downloadUrl: product?.links.direct,
      categoryId: config.categoryMap[key] ?? 'other',
      tags: product?.tags ?? [],
    });
  }

  return catalog;
}

export function matchesLinkCatalogSearch(
  item: LinkCatalogItem,
  query: string,
  categoryLabel: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const haystack = normalizeSearchText(
    [
      item.name,
      item.title,
      item.slug,
      item.description,
      categoryLabel,
      ...item.tags,
    ].join(' '),
  );

  return normalizedQuery.split(' ').every((token) => haystack.includes(token));
}
