export type ShareBannerId = 'horizontal' | 'square' | 'story';
export type ShareBannerTheme = 'dark' | 'light';

export interface ShareBanner {
  id: ShareBannerId;
  theme: ShareBannerTheme;
  src: string;
  fileName: string;
  width: number;
  height: number;
  labelKey: string;
  themeLabelKey: string;
}

const SHARE_BANNER_SLUGS: Record<string, string> = {
  'mhk.webtools': '01-webtools',
  'mhk.sport': '02-sport',
  'mhk.period': '03-period',
  'mhk.calender': '04-calendar',
  'mhk.shirdalmarket': '05-shirdalmarket',
  'mhk.finance': '06-finance',
  'mhk.task': '07-task',
  'mhk.chavooshan': '08-chavooshan',
  'mhk.zolfdota': '09-zolfdota',
  'mhk.dorgardoon': '10-dorgardoon',
  'mhk.checklist': '11-checklist',
  'mhk.molkrey': '12-molkrey',
  'mhk.zoorvan': '13-zoorvan',
  'mhk.zamaanak': '14-zamaanak',
  'mhk.hengam': '15-hengam',
  'mhk.f1': '16-f1',
  'mhk.shekaste': '17-shekaste',
  'mhk.motogp': '18-motogp',
  'mhk.buy': '19-buy',
  'mhk.service': '20-service',
  'mhk.safar': '21-safar',
  'mhk.school': '22-school',
  'mhk.nerkh': '23-nerkh',
  'mhk.health': '24-health',
  'mhk.weather': '25-weather',
  'mhk.english': '26-english',
  'mhk.memory': '27-memory',
  'mhk.ai.tools': '28-ai-tools',
  'mhk.ghazal': '29-ghazal',
  'mhk.movie': '30-movie',
  'mhk.habit': '31-habit',
  'mhk.gamebox': '32-gamebox',
  'mhk.chista': '33-chista',
  'crm.zamaanak': '34-payvand',
};

const SHARE_BANNER_SPECS: Array<{
  id: ShareBannerId;
  width: number;
  height: number;
  labelKey: string;
}> = [
  {
    id: 'horizontal',
    width: 1200,
    height: 630,
    labelKey: 'product.bannerHorizontal',
  },
  { id: 'square', width: 1080, height: 1080, labelKey: 'product.bannerSquare' },
  { id: 'story', width: 1080, height: 1920, labelKey: 'product.bannerStory' },
];

const SHARE_BANNER_THEMES: Array<{
  theme: ShareBannerTheme;
  suffix: string;
  labelKey: string;
}> = [
  { theme: 'dark', suffix: '', labelKey: 'product.bannerDark' },
  { theme: 'light', suffix: '-light', labelKey: 'product.bannerLight' },
];

export function getShareBannerSlug(productId: string): string | undefined {
  return SHARE_BANNER_SLUGS[productId];
}

export function getShareBanners(productId: string): ShareBanner[] {
  const slug = SHARE_BANNER_SLUGS[productId];
  if (!slug) return [];

  return SHARE_BANNER_THEMES.flatMap(({ theme, suffix, labelKey }) =>
    SHARE_BANNER_SPECS.map((spec) => ({
      ...spec,
      theme,
      src: `/share/${slug}/banner-${spec.id}${suffix}.png`,
      fileName: `${slug}-banner-${spec.id}${suffix}.png`,
      themeLabelKey: labelKey,
    })),
  );
}
