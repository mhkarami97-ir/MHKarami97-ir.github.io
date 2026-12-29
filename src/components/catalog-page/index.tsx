import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import type { IconType } from 'react-icons';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCube,
  FaDownload,
  FaGlobe,
  FaLaptop,
  FaMobileAlt,
  FaPlug,
  FaPuzzlePiece,
  FaSearch,
  FaStar,
  FaThLarge,
  FaTimes,
} from 'react-icons/fa';
import { BG_COLOR } from '../../constants';
import type { Theme } from '../../theme';
import { useLanguage, type Language } from '../../i18n';
import { skeleton } from '../../utils';
import Footer from '../footer';
import LanguageSwitcher from '../language-switcher';
import LazyImage from '../lazy-image';

const SITE_URL = 'https://mhkarami97.ir';

export interface CatalogPageItem {
  id: string;
  slug: string;
  name: string;
  title?: string;
  description: string;
  icon: string;
  link: string;
  /** Direct store link (e.g. Cafe Bazaar) for the quick-download action. */
  downloadUrl?: string;
  /** Absolute URL used in structured data; defaults to the internal product URL. */
  url?: string;
  categoryId: string;
  tags: string[];
}

export interface CatalogPageCategory {
  id: string;
  label: Record<Language, string>;
}

export interface CatalogPageCopy {
  title: string;
  metaDescription: string;
  badge: string;
  breadcrumb: string;
  heroTitle: string;
  heroDescription: string;
  statsItems: string;
  statsCategories: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearch: string;
  filterAria: string;
  all: string;
  resultsCount: (count: number) => string;
  clearFilters: string;
  emptyTitle: string;
  emptyDescription: string;
  viewItem: string;
  quickDownload?: string;
  featuredLabel?: string;
  footerNote: string;
}

type CatalogKind =
  'apps' | 'websites' | 'extensions' | 'software' | 'jetbrains' | 'nuget';
type CatalogBasePath =
  '/apps' | '/websites' | '/extensions' | '/software' | '/jetbrains' | '/nuget';
type CategoryFilter = string | 'all';

type Props<T extends CatalogPageItem> = {
  kind: CatalogKind;
  basePath: CatalogBasePath;
  items: T[];
  categories: CatalogPageCategory[];
  categoryIcons: Record<string, IconType>;
  matchesSearch: (item: T, query: string, categoryLabel: string) => boolean;
  copy: CatalogPageCopy;
  headerIcon: IconType;
  highlightedSlug?: string;
  onNavigateHome?: () => void;
  onNavigateItem?: (link: string) => void;
  /** Localized site footer HTML; when present, the home-page footer style is used. */
  footerContent?: string | null;
  theme?: Theme;
  onToggleTheme?: () => void;
};

const CHIP_BASE =
  'inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:text-xs';

const CategoryChip = ({
  active,
  label,
  count,
  icon: Icon,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  icon: IconType;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`${CHIP_BASE} ${
      active
        ? 'border-primary bg-primary text-primary-content shadow-sm'
        : 'border-base-300 bg-base-100 text-base-content/75 hover:border-primary/40 hover:bg-primary/5 hover:text-primary'
    }`}
  >
    <Icon className="h-3 w-3 shrink-0" />
    <span>{label}</span>
    <span
      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
        active
          ? 'bg-primary-content/20 text-primary-content'
          : 'bg-base-200 text-base-content/60'
      }`}
    >
      {count}
    </span>
  </button>
);

function CatalogPage<T extends CatalogPageItem>({
  kind,
  basePath,
  items,
  categories,
  categoryIcons,
  matchesSearch,
  copy,
  headerIcon: HeaderIcon,
  highlightedSlug,
  onNavigateHome,
  onNavigateItem,
  footerContent,
  theme,
  onToggleTheme,
}: Props<T>) {
  const { language, dir, localizePath, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const availableCategories = useMemo(
    () =>
      categories.filter(
        (category) => (categoryCounts.get(category.id) ?? 0) > 0,
      ),
    [categories, categoryCounts],
  );

  const normalizedHighlightSlug = highlightedSlug?.trim().toLowerCase();
  const highlightedItem = useMemo(() => {
    if (!normalizedHighlightSlug) return undefined;
    return items.find(
      (item) => item.slug.toLowerCase() === normalizedHighlightSlug,
    );
  }, [items, normalizedHighlightSlug]);

  const highlightedRef = useRef<HTMLDivElement | null>(null);

  // Arriving from the promo banner: glide down to the featured card so the
  // highlighted app is actually on screen instead of only reordered.
  useEffect(() => {
    if (!highlightedItem) return;
    const node = highlightedRef.current;
    if (!node) return;
    const reduceMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const timer = window.setTimeout(() => {
      node.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [highlightedItem]);

  const orderedItems = useMemo(() => {
    if (!highlightedItem) return items;
    return [
      highlightedItem,
      ...items.filter((item) => item !== highlightedItem),
    ];
  }, [highlightedItem, items]);

  const filteredItems = useMemo(
    () =>
      orderedItems.filter((item) => {
        if (activeCategory !== 'all' && item.categoryId !== activeCategory) {
          return false;
        }
        const category =
          categories.find((entry) => entry.id === item.categoryId) ??
          categories[categories.length - 1];
        return matchesSearch(item, query, category?.label[language] ?? '');
      }),
    [activeCategory, categories, language, matchesSearch, orderedItems, query],
  );

  const hasActiveFilters = activeCategory !== 'all' || query.trim() !== '';

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('all');
  };

  const handleItemClick = (event: MouseEvent<HTMLAnchorElement>, item: T) => {
    if (!onNavigateItem || /^https?:\/\//i.test(item.link)) return;
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigateItem(item.link);
  };

  const pagePath = language === 'en' ? `/en${basePath}` : basePath;
  const canonicalUrl = `${SITE_URL}${pagePath}/`;
  const faUrl = `${SITE_URL}${basePath}/`;
  const enUrl = `${SITE_URL}/en${basePath}/`;
  const ownerName =
    language === 'en' ? 'Mohammad Hossein Karami' : 'محمد حسین کرمی';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: copy.title,
    description: copy.metaDescription,
    url: canonicalUrl,
    inLanguage: language === 'en' ? 'en-US' : 'fa-IR',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url:
          item.url ||
          `${SITE_URL}${language === 'en' ? '/en' : ''}/p/${item.slug}/`,
      })),
    },
  };

  const tabs: Array<{
    id: CatalogKind;
    href: string;
    label: string;
    icon: IconType;
  }> = [
    {
      id: 'apps',
      href: localizePath('/apps'),
      label: t('apps.breadcrumb'),
      icon: FaMobileAlt,
    },
    {
      id: 'websites',
      href: localizePath('/websites'),
      label: t('websites.breadcrumb'),
      icon: FaGlobe,
    },
    {
      id: 'extensions',
      href: localizePath('/extensions'),
      label: t('extensions.breadcrumb'),
      icon: FaPuzzlePiece,
    },
    {
      id: 'software',
      href: localizePath('/software'),
      label: t('software.breadcrumb'),
      icon: FaLaptop,
    },
    {
      id: 'jetbrains',
      href: localizePath('/jetbrains'),
      label: t('jetbrains.breadcrumb'),
      icon: FaPlug,
    },
    {
      id: 'nuget',
      href: localizePath('/nuget'),
      label: t('nuget.breadcrumb'),
      icon: FaCube,
    },
  ];

  const activeCategoryLabel =
    activeCategory !== 'all'
      ? categories.find((category) => category.id === activeCategory)?.label[
          language
        ]
      : undefined;

  return (
    <HelmetProvider>
      <div
        className="fade-in min-h-screen bg-base-200/40 px-3.5 py-5 text-base-content sm:px-6 sm:py-8 lg:px-8"
        dir={dir}
        lang={language}
      >
        <Helmet>
          <title>{copy.title}</title>
          <meta name="description" content={copy.metaDescription} />
          <link rel="canonical" href={canonicalUrl} />
          <link rel="alternate" hrefLang="fa" href={faUrl} />
          <link rel="alternate" hrefLang="en" href={enUrl} />
          <link rel="alternate" hrefLang="x-default" href={faUrl} />

          <meta property="og:type" content="website" />
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:title" content={copy.title} />
          <meta property="og:description" content={copy.metaDescription} />
          <meta property="og:site_name" content={ownerName} />
          <meta
            property="og:locale"
            content={language === 'en' ? 'en_US' : 'fa_IR'}
          />
          <meta
            property="og:locale:alternate"
            content={language === 'en' ? 'fa_IR' : 'en_US'}
          />

          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={copy.title} />
          <meta name="twitter:description" content={copy.metaDescription} />

          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        </Helmet>

        <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="card flex flex-row items-center justify-between gap-3 rounded-2xl border border-base-300 bg-base-100/90 px-3.5 py-2.5 shadow-sm backdrop-blur-md sm:px-4 sm:py-3"
          >
            <a
              href={localizePath('/')}
              onClick={(event) => {
                if (onNavigateHome) {
                  event.preventDefault();
                  onNavigateHome();
                }
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition-all duration-200 hover:bg-primary hover:text-white sm:px-3.5 sm:text-sm"
            >
              <FaArrowRight
                className={`h-3.5 w-3.5 shrink-0 ${
                  language === 'en' ? 'rotate-180' : ''
                }`}
              />
              <span>{t('common.backHome')}</span>
            </a>

            <div className="flex items-center gap-2 text-xs font-medium text-base-content/70 sm:gap-3 sm:text-sm">
              <span className="hidden sm:inline">{t('common.home')}</span>
              <span className="hidden opacity-40 sm:inline">/</span>
              <span className="badge badge-sm badge-outline border-primary/40 font-semibold text-primary">
                {copy.breadcrumb}
              </span>
            </div>
          </nav>

          <main className="space-y-5 sm:space-y-6">
            <section
              aria-labelledby={`${kind}-page-title`}
              className="card overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl"
            >
              <div className="border-b border-base-300 bg-gradient-to-l from-primary/15 via-primary/5 to-transparent px-4 py-5 sm:px-8 sm:py-7">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-content shadow-sm sm:text-xs">
                      <HeaderIcon className="h-3 w-3" />
                      {copy.badge}
                    </span>
                    <h1
                      id={`${kind}-page-title`}
                      className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl"
                    >
                      {copy.heroTitle}
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-base-content/75 sm:text-base">
                      {copy.heroDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {tabs.map((tab) => {
                        const TabIcon = tab.icon;
                        const isActive = tab.id === kind;
                        return (
                          <a
                            key={tab.id}
                            href={tab.href}
                            aria-current={isActive ? 'page' : undefined}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all duration-200 sm:text-xs ${
                              isActive
                                ? 'border-primary bg-primary text-primary-content shadow-sm'
                                : 'border-base-300 bg-base-100/80 text-base-content/70 hover:border-primary/40 hover:bg-primary/5 hover:text-primary'
                            }`}
                          >
                            <TabIcon className="h-3 w-3 shrink-0" />
                            {tab.label}
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:gap-3 lg:min-w-[220px]">
                    <div className="rounded-2xl border border-base-300 bg-base-100/80 px-4 py-3 text-center shadow-sm">
                      <div className="text-xl font-extrabold leading-none text-primary sm:text-2xl">
                        {items.length}
                      </div>
                      <div className="mt-1 text-[10px] font-medium text-base-content/60 sm:text-xs">
                        {copy.statsItems}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-base-300 bg-base-100/80 px-4 py-3 text-center shadow-sm">
                      <div className="text-xl font-extrabold leading-none text-primary sm:text-2xl">
                        {availableCategories.length}
                      </div>
                      <div className="mt-1 text-[10px] font-medium text-base-content/60 sm:text-xs">
                        {copy.statsCategories}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <form
                  role="search"
                  onSubmit={(event) => event.preventDefault()}
                  className="relative"
                >
                  <label htmlFor={`${kind}-search`} className="sr-only">
                    {copy.searchLabel}
                  </label>
                  <FaSearch
                    className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40 ${
                      language === 'en' ? 'left-3.5' : 'right-3.5'
                    }`}
                  />
                  <input
                    id={`${kind}-search`}
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={copy.searchPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    className={`input input-bordered h-12 w-full rounded-2xl border-base-300 bg-base-200/40 text-sm font-medium text-base-content placeholder:text-base-content/45 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                      language === 'en' ? 'pl-10 pr-11' : 'pr-10 pl-11'
                    }`}
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={copy.clearSearch}
                      title={copy.clearSearch}
                      className={`absolute top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-base-content/50 transition-colors hover:bg-base-300 hover:text-base-content ${
                        language === 'en' ? 'right-2' : 'left-2'
                      }`}
                    >
                      <FaTimes className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </form>

                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label={copy.filterAria}
                >
                  <CategoryChip
                    active={activeCategory === 'all'}
                    label={copy.all}
                    count={items.length}
                    icon={FaThLarge}
                    onClick={() => setActiveCategory('all')}
                  />
                  {availableCategories.map((category) => (
                    <CategoryChip
                      key={category.id}
                      active={activeCategory === category.id}
                      label={category.label[language]}
                      count={categoryCounts.get(category.id) ?? 0}
                      icon={categoryIcons[category.id] ?? HeaderIcon}
                      onClick={() => setActiveCategory(category.id)}
                    />
                  ))}
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-base-content/60 sm:text-sm"
              >
                {copy.resultsCount(filteredItems.length)}
                {activeCategoryLabel ? (
                  <span className="text-base-content/45">
                    {' '}
                    · {activeCategoryLabel}
                  </span>
                ) : null}
                {query.trim() ? (
                  <span className="text-base-content/45">
                    {' '}
                    · «{query.trim()}»
                  </span>
                ) : null}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-base-300 bg-base-100 px-3 py-1 text-[11px] font-semibold text-base-content/70 transition-colors hover:border-primary/40 hover:text-primary sm:text-xs"
                >
                  <FaTimes className="h-3 w-3" />
                  {copy.clearFilters}
                </button>
              ) : null}
            </div>

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {filteredItems.map((item) => {
                  const categoryLabel =
                    categories.find(
                      (category) => category.id === item.categoryId,
                    )?.label[language] ?? '';
                  const CategoryIcon =
                    categoryIcons[item.categoryId] ?? HeaderIcon;
                  const isExternal = /^https?:\/\//i.test(item.link);
                  const isHighlighted = Boolean(
                    highlightedItem && item === highlightedItem,
                  );

                  return (
                    <div
                      key={item.id}
                      ref={isHighlighted ? highlightedRef : undefined}
                      data-highlighted={isHighlighted ? 'true' : undefined}
                      className={`group card relative flex h-full flex-col overflow-hidden rounded-3xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${
                        isHighlighted
                          ? 'border-primary/70 bg-gradient-to-br from-primary/10 via-base-100 to-base-100 shadow-lg ring-2 ring-primary/35 hover:border-primary'
                          : 'border-base-300 bg-base-100 shadow-sm hover:border-primary/40'
                      }`}
                    >
                      {isHighlighted ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-primary via-secondary to-accent"
                        />
                      ) : null}
                      <a
                        href={item.link}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        onClick={(event) => handleItemClick(event, item)}
                        className="flex flex-1 flex-col gap-3 rounded-t-3xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 sm:p-5"
                      >
                        {isHighlighted && copy.featuredLabel ? (
                          <div className="flex items-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-content shadow-sm">
                              <FaStar className="h-3 w-3 shrink-0" />
                              {copy.featuredLabel}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-base-200 shadow-md ring-2 ring-offset-2 ring-offset-base-100 transition-all duration-300 group-hover:shadow-lg group-hover:ring-primary/60 sm:h-16 sm:w-16 sm:rounded-3xl ${
                              isHighlighted
                                ? 'ring-primary/50 shadow-lg'
                                : 'ring-base-300'
                            }`}
                          >
                            <LazyImage
                              src={item.icon}
                              alt={item.name}
                              placeholder={skeleton({
                                widthCls: 'w-full',
                                heightCls: 'h-full',
                                shape: '',
                              })}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h2 className="truncate text-base font-extrabold leading-6 text-base-content transition-colors group-hover:text-primary sm:text-lg">
                              {item.name}
                            </h2>
                            {item.title && item.title !== item.name ? (
                              <p className="mt-0.5 truncate text-[11px] font-medium text-base-content/50">
                                {item.title}
                              </p>
                            ) : null}
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/70 px-2 py-0.5 text-[10px] font-semibold text-base-content/70">
                              <CategoryIcon className="h-3 w-3 shrink-0" />
                              {categoryLabel}
                            </span>
                          </div>
                        </div>

                        {item.description ? (
                          <p className="line-clamp-2 text-xs leading-6 text-base-content/70 sm:text-sm">
                            {item.description}
                          </p>
                        ) : null}
                      </a>

                      <div
                        className={`mt-auto flex flex-wrap items-center ${
                          item.downloadUrl && copy.quickDownload
                            ? 'justify-between'
                            : 'justify-end'
                        } gap-2 border-t border-base-300/70 px-4 pb-4 pt-3 sm:px-5 sm:pb-5`}
                      >
                        {item.downloadUrl && copy.quickDownload ? (
                          <a
                            href={item.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-bold text-primary-content shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:text-xs"
                          >
                            <FaDownload className="h-3 w-3 shrink-0" />
                            {copy.quickDownload}
                          </a>
                        ) : null}
                        <a
                          href={item.link}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          onClick={(event) => handleItemClick(event, item)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:text-xs"
                        >
                          {copy.viewItem}
                          <FaArrowLeft
                            className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
                              language === 'en'
                                ? 'rotate-180 group-hover:translate-x-0.5'
                                : 'group-hover:-translate-x-0.5'
                            }`}
                          />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card rounded-3xl border border-dashed border-base-300 bg-base-100 px-5 py-10 text-center shadow-sm sm:px-8 sm:py-12">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <FaSearch className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-base-content sm:text-xl">
                  {copy.emptyTitle}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-6 text-base-content/65 sm:text-sm">
                  {copy.emptyDescription}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-primary btn-sm mt-5 rounded-xl px-4 font-bold"
                >
                  <FaTimes className="h-3 w-3" />
                  {copy.clearFilters}
                </button>
              </div>
            )}
          </main>

          {footerContent && theme && onToggleTheme ? (
            <footer
              className={`border-t border-base-content/10 px-3 py-4 text-base-content sm:px-4 lg:px-10 lg:py-5 ${BG_COLOR}`}
            >
              <Footer
                content={footerContent}
                loading={false}
                theme={theme}
                onToggleTheme={onToggleTheme}
              />
            </footer>
          ) : (
            <footer className="card flex flex-col items-center justify-between gap-3 rounded-2xl border border-base-300 bg-base-100/80 px-4 py-3.5 shadow-sm sm:flex-row sm:px-5">
              <p className="text-center text-[11px] leading-5 text-base-content/60 sm:text-start sm:text-xs">
                {copy.footerNote}
              </p>
              <LanguageSwitcher />
            </footer>
          )}
        </div>
      </div>
    </HelmetProvider>
  );
}

export default CatalogPage;
