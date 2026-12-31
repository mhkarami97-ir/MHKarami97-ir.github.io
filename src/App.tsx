import { useCallback, useEffect, useMemo, useState } from 'react';
import GitProfile from './components/gitprofile';
import PrivacyPolicy from './components/privacy-policy';
import ExtensionPrivacyPolicy from './components/extension-privacy-policy';
import ProductDetail from './components/product-detail';
import AppsPage from './components/apps-page';
import WebsitesPage from './components/websites-page';
import LinkCatalogPage from './components/link-catalog-page';
import { LINK_CATALOG_KINDS, type LinkCatalogKind } from './data/link-catalogs';
import ContactPage from './components/contact-page';
import ResumePage from './components/resume-page';
import {
  DEFAULT_LANGUAGE,
  LanguageProvider,
  getLanguageFromPath,
  getStoredLanguage,
  localizePath,
  storeLanguage,
  stripLanguagePrefix,
  type Language,
} from './i18n';
import { localizeConfig } from './i18n/localize-config';
import { applyTheme, getStoredTheme, storeTheme, type Theme } from './theme';

type Route = {
  view:
    | 'home'
    | 'apps'
    | 'websites'
    | 'privacy'
    | 'extension-privacy'
    | 'contact'
    | 'product'
    | 'resume'
    | LinkCatalogKind;
  slug?: string;
};

function parseRoute(): Route {
  if (typeof window === 'undefined') return { view: 'home' };

  const pathname =
    stripLanguagePrefix(window.location.pathname)
      .toLowerCase()
      .replace(/\/+$/, '') || '/';
  const searchParams = new URLSearchParams(window.location.search);

  // Check query param e.g. ?p=mhk.webtools or ?p=contact (from 404.html redirect)
  const queryP = searchParams.get('p');
  if (queryP) {
    const normalizedP = queryP
      .replace(/^en\//i, '')
      .toLowerCase()
      .replace(/\.html$/, '');
    if (normalizedP === 'apps') {
      return { view: 'apps' };
    }
    if (normalizedP === 'websites') {
      return { view: 'websites' };
    }
    const linkCatalogView = LINK_CATALOG_KINDS.find(
      (kind) => normalizedP === kind,
    );
    if (linkCatalogView) {
      return { view: linkCatalogView };
    }
    if (normalizedP === 'contact') {
      return { view: 'contact' };
    }
    if (normalizedP === 'privacy') {
      return { view: 'privacy' };
    }
    const privacySlugMatch = normalizedP.match(/^privacy\/([^/]+)$/);
    if (privacySlugMatch) {
      return { view: 'extension-privacy', slug: privacySlugMatch[1] };
    }
    if (normalizedP === 'resume') {
      return { view: 'resume' };
    }
    return { view: 'product', slug: normalizedP };
  }

  // Check apps
  if (pathname === '/apps' || pathname === '/apps.html') {
    return { view: 'apps' };
  }

  // Check websites
  if (pathname === '/websites' || pathname === '/websites.html') {
    return { view: 'websites' };
  }

  // Check browser extensions, software, JetBrains, and NuGet catalogs
  const linkCatalogPath = LINK_CATALOG_KINDS.find(
    (kind) => pathname === `/${kind}` || pathname === `/${kind}.html`,
  );
  if (linkCatalogPath) {
    return { view: linkCatalogPath };
  }

  // Check contact
  if (pathname === '/contact' || pathname === '/contact.html') {
    return { view: 'contact' };
  }

  // Check resume
  if (pathname === '/resume' || pathname === '/resume.html') {
    return { view: 'resume' };
  }

  // Check privacy
  if (pathname === '/privacy' || pathname === '/privacy.html') {
    return { view: 'privacy' };
  }

  const extensionPrivacyMatch = pathname.match(/^\/privacy\/([^/]+)$/);
  if (extensionPrivacyMatch) {
    return {
      view: 'extension-privacy',
      slug: extensionPrivacyMatch[1].replace(/\.html$/, ''),
    };
  }

  // Check product paths e.g. /p/mhk.webtools or /p/mhk.webtools.html or /product/...
  const pMatch = pathname.match(/^\/(?:p|product|app|project)\/([^/]+)/);
  if (pMatch) {
    const slug = pMatch[1].replace(/\.html$/, '');
    return { view: 'product', slug };
  }

  return { view: 'home' };
}

/** URL language wins; otherwise fall back to the saved preference. */
function detectLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;

  if (getLanguageFromPath(window.location.pathname) === 'en') {
    return 'en';
  }

  const queryP = new URLSearchParams(window.location.search).get('p') || '';
  if (/^en(\/|$)/i.test(queryP)) {
    return 'en';
  }

  return getStoredLanguage();
}

export function App({ config }: { config: Config }) {
  const [route, setRoute] = useState<Route>(parseRoute());
  const [language, setLanguageState] = useState<Language>(() =>
    detectLanguage(),
  );
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  const localizedConfig = useMemo(
    () => localizeConfig(config, language),
    [config, language],
  );

  const linkCatalogItems = useMemo(
    () => ({
      extensions: localizedConfig.browserExtensions?.items || [],
      software: localizedConfig.software?.items || [],
      jetbrains: localizedConfig.jetbrains?.items || [],
      nuget: localizedConfig.nuget?.items || [],
    }),
    [localizedConfig],
  );

  // Apply the persisted/URL language on first load and normalize legacy URLs.
  useEffect(() => {
    const resolvedLanguage = detectLanguage();
    setLanguageState(resolvedLanguage);
    storeLanguage(resolvedLanguage);

    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname;
    const pathLanguage = getLanguageFromPath(pathname);

    if (resolvedLanguage === 'en' && pathLanguage === 'fa') {
      const searchParams = new URLSearchParams(window.location.search);
      const queryP = searchParams.get('p');

      if (queryP) {
        const cleaned = queryP.replace(/^en\//i, '').replace(/\.html$/, '');
        window.history.replaceState({}, '', `/en/${cleaned}`);
      } else {
        window.history.replaceState(
          {},
          '',
          localizePath(
            `${pathname}${window.location.search}${window.location.hash}`,
            'en',
          ),
        );
      }

      setRoute(parseRoute());
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute());
      const nextLanguage = detectLanguage();
      setLanguageState(nextLanguage);
      storeLanguage(nextLanguage);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-language', language);
  }, [language]);

  useEffect(() => {
    applyTheme(theme);
    storeTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigate = useCallback(
    (path: string) => {
      if (typeof window === 'undefined') return;
      const target = localizePath(path, language);
      window.history.pushState({}, '', target);
      setRoute(parseRoute());
      window.scrollTo(0, 0);
    },
    [language],
  );

  const changeLanguage = useCallback(
    (nextLanguage: Language) => {
      if (typeof window === 'undefined' || nextLanguage === language) return;

      const path = stripLanguagePrefix(window.location.pathname);
      const suffix = `${window.location.search}${window.location.hash}`;
      const target = localizePath(`${path}${suffix}`, nextLanguage);

      window.history.pushState({}, '', target);
      setLanguageState(nextLanguage);
      storeLanguage(nextLanguage);
      setRoute(parseRoute());
      window.scrollTo(0, 0);
    },
    [language],
  );

  // Keep every internal link inside the currently selected language.
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented ||
        e.button !== 0
      ) {
        return;
      }

      const target = (e.target as HTMLElement)?.closest?.('a');
      if (!target) return;
      if (target.target && target.target !== '_self') return;
      if (target.hasAttribute('download')) return;

      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || !href.startsWith('/')) return;
      if (href.startsWith('//')) return;

      const cleanPath =
        stripLanguagePrefix(href.split(/[?#]/)[0]).replace(/\/+$/, '') || '/';
      const isInternalRoute =
        cleanPath === '/' ||
        cleanPath === '/apps' ||
        cleanPath === '/websites' ||
        cleanPath === '/contact' ||
        cleanPath === '/resume' ||
        cleanPath === '/privacy' ||
        /^\/privacy\/[^/]+$/.test(cleanPath) ||
        LINK_CATALOG_KINDS.some((kind) => cleanPath === `/${kind}`) ||
        /^\/(?:p|product|app|project)\//.test(cleanPath);

      if (!isInternalRoute) return;

      e.preventDefault();
      navigate(href);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [navigate]);

  return (
    <LanguageProvider language={language} setLanguage={changeLanguage}>
      {route.view === 'websites' ? (
        <WebsitesPage
          websites={localizedConfig.projects?.external?.projects || []}
          onNavigateHome={() => navigate('/')}
          onNavigateItem={(link) => navigate(link)}
          footer={localizedConfig.footer}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : route.view === 'apps' ? (
        <AppsPage
          apps={localizedConfig.apps?.items || []}
          onNavigateHome={() => navigate('/')}
          onNavigateApp={(link) => navigate(link)}
          footer={localizedConfig.footer}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : route.view === 'extensions' ||
        route.view === 'software' ||
        route.view === 'jetbrains' ||
        route.view === 'nuget' ? (
        <LinkCatalogPage
          kind={route.view}
          items={linkCatalogItems[route.view]}
          onNavigateHome={() => navigate('/')}
          onNavigateItem={(link) => navigate(link)}
          footer={localizedConfig.footer}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : route.view === 'contact' ? (
        <ContactPage
          onNavigateHome={() => navigate('/')}
          ownerEmail={config.social?.email}
          ownerTelegram={config.social?.telegram}
          apps={localizedConfig.apps?.items || []}
          footer={localizedConfig.footer}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : route.view === 'privacy' ? (
        <PrivacyPolicy />
      ) : route.view === 'extension-privacy' && route.slug ? (
        <ExtensionPrivacyPolicy slug={route.slug} />
      ) : route.view === 'resume' ? (
        <ResumePage
          config={localizedConfig}
          onNavigateHome={() => navigate('/')}
        />
      ) : route.view === 'product' && route.slug ? (
        <ProductDetail
          slug={route.slug}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigateHome={() => navigate('/')}
          onNavigateProduct={(id) => navigate(`/p/${id}`)}
        />
      ) : (
        <GitProfile
          config={localizedConfig}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}
    </LanguageProvider>
  );
}

export default App;
