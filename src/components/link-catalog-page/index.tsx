import { useMemo } from 'react';
import type { IconType } from 'react-icons';
import {
  FaBolt,
  FaCode,
  FaCogs,
  FaCube,
  FaCubes,
  FaDatabase,
  FaLanguage,
  FaLaptop,
  FaPaintBrush,
  FaPlug,
  FaPuzzlePiece,
  FaThLarge,
  FaTools,
  FaVideo,
  FaStar,
} from 'react-icons/fa';
import {
  buildLinkCatalog,
  LINK_CATALOGS,
  matchesLinkCatalogSearch,
  type LinkCatalogKind,
  type LinkCatalogSourceItem,
} from '../../data/link-catalogs';
import { useLanguage } from '../../i18n';
import type { Theme } from '../../theme';
import CatalogPage, { type CatalogPageCopy } from '../catalog-page';

const CATEGORY_ICONS: Record<LinkCatalogKind, Record<string, IconType>> = {
  extensions: {
    productivity: FaStar,
    appearance: FaPaintBrush,
    meetings: FaVideo,
    other: FaThLarge,
  },
  software: {
    utilities: FaTools,
    system: FaCogs,
    other: FaThLarge,
  },
  jetbrains: {
    rider: FaCode,
    other: FaThLarge,
  },
  nuget: {
    caching: FaDatabase,
    text: FaLanguage,
    performance: FaBolt,
    'data-structures': FaCubes,
    other: FaThLarge,
  },
};

const HEADER_ICONS: Record<LinkCatalogKind, IconType> = {
  extensions: FaPuzzlePiece,
  software: FaLaptop,
  jetbrains: FaPlug,
  nuget: FaCube,
};

type Props = {
  kind: LinkCatalogKind;
  items?: LinkCatalogSourceItem[];
  onNavigateHome?: () => void;
  onNavigateItem?: (link: string) => void;
  footer?: string;
  theme: Theme;
  onToggleTheme: () => void;
};

const LinkCatalogPage = ({
  kind,
  items = [],
  onNavigateHome,
  onNavigateItem,
  footer,
  theme,
  onToggleTheme,
}: Props) => {
  const { language, t } = useLanguage();
  const config = LINK_CATALOGS[kind];
  const highlightedSlug =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
          .get(config.highlightParam)
          ?.trim() || undefined
      : undefined;

  const catalog = useMemo(
    () => buildLinkCatalog(items, language, config),
    [items, language, config],
  );

  const copy: CatalogPageCopy = {
    title: t(`${kind}.title`),
    metaDescription: t(`${kind}.metaDescription`),
    badge: t(`${kind}.badge`),
    breadcrumb: t(`${kind}.breadcrumb`),
    heroTitle: t(`${kind}.heroTitle`),
    heroDescription: t(`${kind}.heroDescription`),
    statsItems: t(`${kind}.statsItems`),
    statsCategories: t(`${kind}.statsCategories`),
    searchLabel: t(`${kind}.searchLabel`),
    searchPlaceholder: t(`${kind}.searchPlaceholder`),
    clearSearch: t(`${kind}.clearSearch`),
    filterAria: t(`${kind}.filterAria`),
    all: t(`${kind}.all`),
    resultsCount: (count) => t(`${kind}.resultsCount`, { count }),
    clearFilters: t(`${kind}.clearFilters`),
    emptyTitle: t(`${kind}.emptyTitle`),
    emptyDescription: t(`${kind}.emptyDescription`),
    viewItem: t(`${kind}.viewItem`),
    quickDownload: t(`${kind}.quickDownload`),
    featuredLabel: t(`${kind}.featured`),
    footerNote: t(`${kind}.footerNote`),
  };

  return (
    <CatalogPage
      kind={kind}
      basePath={config.basePath}
      items={catalog}
      categories={config.categories}
      categoryIcons={CATEGORY_ICONS[kind]}
      matchesSearch={matchesLinkCatalogSearch}
      copy={copy}
      headerIcon={HEADER_ICONS[kind]}
      highlightedSlug={highlightedSlug}
      onNavigateHome={onNavigateHome}
      onNavigateItem={onNavigateItem}
      footerContent={footer}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  );
};

export default LinkCatalogPage;
