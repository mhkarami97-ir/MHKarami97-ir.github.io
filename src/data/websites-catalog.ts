import type { Language } from '../i18n';
import { normalizeSearchText } from './apps-catalog';
import { getProductById } from './products-en';

export type WebsiteCategoryId =
  | 'tech'
  | 'learning'
  | 'culture'
  | 'knowledge'
  | 'travel'
  | 'lifestyle'
  | 'other';

export interface WebsiteCategoryDefinition {
  id: WebsiteCategoryId;
  label: Record<Language, string>;
}

export const WEBSITE_CATEGORIES: WebsiteCategoryDefinition[] = [
  {
    id: 'tech',
    label: { fa: 'فناوری و برنامه‌نویسی', en: 'Tech & Programming' },
  },
  {
    id: 'learning',
    label: { fa: 'آموزش و یادگیری', en: 'Learning & Education' },
  },
  {
    id: 'culture',
    label: { fa: 'کتاب، شعر و هنر', en: 'Books, Poetry & Arts' },
  },
  {
    id: 'knowledge',
    label: { fa: 'دانش و اندیشه', en: 'Knowledge & Ideas' },
  },
  { id: 'travel', label: { fa: 'سفر و طبیعت', en: 'Travel & Outdoors' } },
  { id: 'lifestyle', label: { fa: 'سبک زندگی', en: 'Lifestyle' } },
  { id: 'other', label: { fa: 'سایر', en: 'Other' } },
];

export const WEBSITE_CATEGORY_MAP: Record<string, WebsiteCategoryId> = {
  tarfand: 'tech',
  blog: 'tech',
  trick: 'tech',
  algorithm: 'tech',
  link: 'tech',
  prompt: 'tech',

  learn: 'learning',
  dictionary: 'learning',
  film: 'learning',
  teach: 'learning',

  book: 'culture',
  video: 'culture',
  poem: 'culture',
  sentence: 'culture',

  economy: 'knowledge',
  politic: 'knowledge',
  science: 'knowledge',
  person: 'knowledge',
  date: 'knowledge',

  travel: 'travel',
  trip: 'travel',
  event: 'travel',

  experience: 'lifestyle',
  list: 'lifestyle',
};

export function getWebsiteCategoryDefinition(
  id: WebsiteCategoryId,
): WebsiteCategoryDefinition {
  return (
    WEBSITE_CATEGORIES.find((category) => category.id === id) ??
    WEBSITE_CATEGORIES[WEBSITE_CATEGORIES.length - 1]
  );
}

export interface WebsiteCatalogItem {
  id: string;
  slug: string;
  name: string;
  title?: string;
  description: string;
  icon: string;
  link: string;
  url?: string;
  categoryId: WebsiteCategoryId;
  tags: string[];
}

type WebsiteLinkItem = {
  title?: string;
  name?: string;
  description?: string;
  imageUrl?: string;
  link?: string;
};

/**
 * Builds the website listing from the home page's external projects section
 * so the page mirrors that list while enriching it with product metadata.
 */
export function buildWebsiteCatalog(
  items: WebsiteLinkItem[],
  language: Language,
): WebsiteCatalogItem[] {
  const seen = new Set<string>();
  const catalog: WebsiteCatalogItem[] = [];

  for (const item of items) {
    const link = item.link?.trim();
    if (!link) continue;

    const match = link.match(/^\/(?:en\/)?p\/([^/?#]+)/i);
    const rawSlug = match ? decodeURIComponent(match[1]) : '';
    const slug = rawSlug || link;
    const key = slug.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const product = rawSlug ? getProductById(rawSlug, language) : undefined;
    const categoryId = rawSlug
      ? (WEBSITE_CATEGORY_MAP[rawSlug.toLowerCase()] ?? 'other')
      : 'other';
    const name = item.title || item.name || product?.name || rawSlug || link;

    catalog.push({
      id: product?.id || rawSlug || name,
      slug,
      name,
      description: item.description || product?.shortDescription || '',
      icon: item.imageUrl || product?.icon || '',
      link,
      url: product?.links?.direct || undefined,
      categoryId,
      tags: product?.tags ?? [],
    });
  }

  return catalog;
}

export function matchesWebsiteSearch(
  website: WebsiteCatalogItem,
  query: string,
  categoryLabel: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const haystack = normalizeSearchText(
    [
      website.name,
      website.title,
      website.slug,
      website.description,
      categoryLabel,
      ...website.tags,
    ].join(' '),
  );

  return normalizedQuery.split(' ').every((token) => haystack.includes(token));
}
