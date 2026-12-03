/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { translations } from './translations';

export type Language = 'fa' | 'en';

export type TFunction = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export const DEFAULT_LANGUAGE: Language = 'fa';
export const LANGUAGE_STORAGE_KEY = 'mhkarami97-language';

export function isLanguage(value: unknown): value is Language {
  return value === 'fa' || value === 'en';
}

/** Returns the language encoded in a URL pathname. Persian is the default. */
export function getLanguageFromPath(pathname: string): Language {
  return /^\/en(?:\/|$)/i.test(pathname || '') ? 'en' : 'fa';
}

/** Removes a leading `/en` language prefix, preserving the root path. */
export function stripLanguagePrefix(pathname: string): string {
  const stripped = (pathname || '/').replace(/^\/en(?=\/|$)/i, '');
  return stripped || '/';
}

/**
 * Adds or removes the `/en` prefix so that `path` belongs to `language`.
 * External URLs, hash links and protocol links are returned untouched.
 */
export function localizePath(path: string, language: Language): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) {
    return path;
  }

  const match = path.match(/^([^?#]*)([\s\S]*)$/);
  const pathname = match?.[1] || '/';
  const suffix = match?.[2] || '';
  const cleanPath = stripLanguagePrefix(pathname);

  if (language === 'en') {
    return `${cleanPath === '/' ? '/en' : `/en${cleanPath}`}${suffix}`;
  }

  return `${cleanPath}${suffix}`;
}

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function storeLanguage(language: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage failures (private mode, disabled storage, etc.)
  }
}

function interpolate(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key)
      ? String(params[key])
      : match,
  );
}

export function translate(
  language: Language,
  key: string,
  params?: Record<string, string | number>,
): string {
  const dictionary = translations[language] || translations[DEFAULT_LANGUAGE];
  const template = dictionary[key] ?? translations.fa[key] ?? key;
  return interpolate(template, params);
}

export type LanguageContextValue = {
  language: Language;
  dir: 'rtl' | 'ltr';
  isPersian: boolean;
  t: TFunction;
  localizePath: (path: string) => string;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  language,
  setLanguage,
  children,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
  children: ReactNode;
}) {
  const t = useCallback<TFunction>(
    (key, params) => translate(language, key, params),
    [language],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      dir: language === 'fa' ? 'rtl' : 'ltr',
      isPersian: language === 'fa',
      t,
      localizePath: (path: string) => localizePath(path, language),
      setLanguage,
    }),
    [language, setLanguage, t],
  );

  return createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return context;
}
