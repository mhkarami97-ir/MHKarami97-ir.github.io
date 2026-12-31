import rawExtensionPrivacy from './extension-privacy.json';
import type { Language } from '../i18n';

export interface ExtensionPrivacySection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface ExtensionPrivacyContent {
  title: string;
  metaDescription: string;
  intro: string;
  sections: ExtensionPrivacySection[];
}

interface ExtensionPrivacyRecord {
  updated: Record<Language, string>;
  fa: ExtensionPrivacyContent;
  en: ExtensionPrivacyContent;
}

export interface ResolvedExtensionPrivacy extends ExtensionPrivacyContent {
  slug: string;
  updated: string;
}

const EXTENSION_PRIVACY = rawExtensionPrivacy as Record<
  string,
  ExtensionPrivacyRecord
>;

export function getExtensionPrivacy(
  slug: string,
  language: Language,
): ResolvedExtensionPrivacy | undefined {
  const key = slug.toLowerCase();
  const record = EXTENSION_PRIVACY[key];
  if (!record) return undefined;

  return {
    slug: key,
    ...record[language],
    updated: record.updated[language],
  };
}

export function getExtensionPrivacySlugs(): string[] {
  return Object.keys(EXTENSION_PRIVACY);
}
