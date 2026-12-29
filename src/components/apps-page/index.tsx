import { useMemo } from 'react';
import type { IconType } from 'react-icons';
import {
  FaBookOpen,
  FaBriefcase,
  FaCalendarAlt,
  FaGraduationCap,
  FaHeartbeat,
  FaHome,
  FaPlane,
  FaThLarge,
  FaTools,
  FaWallet,
} from 'react-icons/fa';
import {
  APP_CATEGORIES,
  buildAppCatalog,
  matchesAppSearch,
  type AppCategoryId,
} from '../../data/apps-catalog';
import { useLanguage } from '../../i18n';
import type { Theme } from '../../theme';
import CatalogPage, { type CatalogPageCopy } from '../catalog-page';

const CATEGORY_ICONS: Record<AppCategoryId, IconType> = {
  tools: FaTools,
  health: FaHeartbeat,
  planning: FaCalendarAlt,
  education: FaGraduationCap,
  culture: FaBookOpen,
  finance: FaWallet,
  travel: FaPlane,
  home: FaHome,
  business: FaBriefcase,
  other: FaThLarge,
};

type AppLinkItem = {
  name: string;
  imageUrl: string;
  link: string;
};

type Props = {
  apps?: AppLinkItem[];
  onNavigateHome?: () => void;
  onNavigateApp?: (link: string) => void;
  footer?: string;
  theme: Theme;
  onToggleTheme: () => void;
};

const AppsPage = ({
  apps = [],
  onNavigateHome,
  onNavigateApp,
  footer,
  theme,
  onToggleTheme,
}: Props) => {
  const { language, t } = useLanguage();
  const highlightedSlug =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('app')?.trim() ||
        undefined
      : undefined;

  const catalog = useMemo(
    () => buildAppCatalog(apps, language),
    [apps, language],
  );

  const copy: CatalogPageCopy = {
    title: t('apps.title'),
    metaDescription: t('apps.metaDescription'),
    badge: t('apps.badge'),
    breadcrumb: t('apps.breadcrumb'),
    heroTitle: t('apps.heroTitle'),
    heroDescription: t('apps.heroDescription'),
    statsItems: t('apps.statsApps'),
    statsCategories: t('apps.statsCategories'),
    searchLabel: t('apps.searchLabel'),
    searchPlaceholder: t('apps.searchPlaceholder'),
    clearSearch: t('apps.clearSearch'),
    filterAria: t('apps.filterAria'),
    all: t('apps.all'),
    resultsCount: (count) => t('apps.resultsCount', { count }),
    clearFilters: t('apps.clearFilters'),
    emptyTitle: t('apps.emptyTitle'),
    emptyDescription: t('apps.emptyDescription'),
    viewItem: t('apps.viewApp'),
    quickDownload: t('apps.quickDownload'),
    featuredLabel: t('apps.featured'),
    footerNote: t('apps.footerNote'),
  };

  return (
    <CatalogPage
      kind="apps"
      basePath="/apps"
      items={catalog}
      categories={APP_CATEGORIES}
      categoryIcons={CATEGORY_ICONS as Record<string, IconType>}
      matchesSearch={matchesAppSearch}
      copy={copy}
      headerIcon={FaThLarge}
      highlightedSlug={highlightedSlug}
      onNavigateHome={onNavigateHome}
      onNavigateItem={onNavigateApp}
      footerContent={footer}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  );
};

export default AppsPage;
