import rawProductsEn from './products-en.json';
import { PRODUCTS, type ProductConfig } from './products';
import type { Language } from '../i18n';

export interface ProductTranslation {
  id: string;
  name: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  tags: string[];
}

export const PRODUCTS_EN = rawProductsEn as Record<string, ProductTranslation>;

/** Merges an English translation onto the canonical Persian product record. */
export function localizeProduct(
  product: ProductConfig,
  language: Language,
): ProductConfig {
  if (language === 'fa') return product;

  const translation = PRODUCTS_EN[product.id];
  if (!translation) return product;

  return {
    ...product,
    name: translation.name,
    title: translation.title,
    category: translation.category,
    shortDescription: translation.shortDescription,
    fullDescription: translation.fullDescription,
    features: translation.features,
    tags: translation.tags,
  };
}

export function getProductById(
  id: string,
  language: Language = 'fa',
): ProductConfig | undefined {
  const product = PRODUCTS.find(
    (item) => item.id.toLowerCase() === id.toLowerCase(),
  );
  return product ? localizeProduct(product, language) : undefined;
}

export function getProductsByType(
  type: ProductConfig['type'],
  language: Language = 'fa',
): ProductConfig[] {
  return PRODUCTS.filter((product) => product.type === type).map((product) =>
    localizeProduct(product, language),
  );
}

export function getLocalizedProducts(language: Language): ProductConfig[] {
  return PRODUCTS.map((product) => localizeProduct(product, language));
}

/** Looks up the English product associated with an internal `/p/:id` link. */
export function getEnglishProductByLink(
  link?: string,
): ProductTranslation | undefined {
  if (!link) return undefined;
  const match = link.match(/\/p\/([^/?#]+)/);
  if (!match) return undefined;
  return PRODUCTS_EN[decodeURIComponent(match[1])];
}
