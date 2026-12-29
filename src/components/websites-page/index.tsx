import { useMemo } from 'react';
import type { IconType } from 'react-icons';
import {
  FaBookOpen,
  FaCompass,
  FaGlobe,
  FaGraduationCap,
  FaLaptopCode,
  FaLightbulb,
  FaStar,
} from 'react-icons/fa';
import {
  buildWebsiteCatalog,
  matchesWebsiteSearch,
  WEBSITE_CATEGORIES,
  type WebsiteCategoryId,
} from '../../data/websites-catalog';
import { useLanguage } from '../../i18n';
import type { Theme } from '../../theme';
import CatalogPage, { type CatalogPageCopy } from '../catalog-page';

const CATEGORY_ICONS: Record<WebsiteCategoryId, IconType> = {
  tech: FaLaptopCode,
  learning: FaGraduationCap,
  culture: FaBookOpen,
  knowledge: FaLightbulb,
  travel: FaCompass,
  lifestyle: FaStar,
  other: FaGlobe,
};

type WebsiteLinkItem = {
  title?: string;
  name?: string;
  description?: string;
  imageUrl?: string;
  link?: string;
};

type Props = {
  websites?: WebsiteLinkItem[];
  onNavigateHome?: () => void;
  onNavigateItem?: (link: string) => void;
  footer?: string;
  theme: Theme;
  onToggleTheme: () => void;
};

const WebsitesPage = ({
  websites = [],
  onNavigateHome,
  onNavigateItem,
  footer,
  theme,
  onToggleTheme,
}: Props) => {
  const { language, t } = useLanguage();

  const highlightedSlug =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('site')?.trim() ||
        undefined
      : undefined;

  const catalog = useMemo(
    () => buildWebsiteCatalog(websites, language),
    [websites, language],
  );

  const copy: CatalogPageCopy = {
    title: t('websites.title'),
    metaDescription: t('websites.metaDescription'),
    badge: t('websites.badge'),
    breadcrumb: t('websites.breadcrumb'),
    heroTitle: t('websites.heroTitle'),
    heroDescription: t('websites.heroDescription'),
    statsItems: t('websites.statsWebsites'),
    statsCategories: t('websites.statsCategories'),
    searchLabel: t('websites.searchLabel'),
    searchPlaceholder: t('websites.searchPlaceholder'),
    clearSearch: t('websites.clearSearch'),
    filterAria: t('websites.filterAria'),
    all: t('websites.all'),
    resultsCount: (count) => t('websites.resultsCount', { count }),
    clearFilters: t('websites.clearFilters'),
    emptyTitle: t('websites.emptyTitle'),
    emptyDescription: t('websites.emptyDescription'),
    viewItem: t('websites.viewItem'),
    footerNote: t('websites.footerNote'),
  };

  return (
    <CatalogPage
      kind="websites"
      basePath="/websites"
      items={catalog}
      categories={WEBSITE_CATEGORIES}
      categoryIcons={CATEGORY_ICONS as Record<string, IconType>}
      matchesSearch={matchesWebsiteSearch}
      copy={copy}
      headerIcon={FaGlobe}
      highlightedSlug={highlightedSlug}
      onNavigateHome={onNavigateHome}
      onNavigateItem={onNavigateItem}
      footerContent={footer}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  );
};

export default WebsitesPage;
