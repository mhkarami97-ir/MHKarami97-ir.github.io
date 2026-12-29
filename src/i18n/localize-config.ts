import type { Language } from './index';
import { getEnglishProductByLink } from '../data/products-en';

const TELEGRAM_BOT_NAMES: Record<string, string> = {
  what_my_price_bot: 'Live Gold Price',
  my_persian_fortune_telling_bot: 'Fortune Telling',
  my_english_persian_learner_bot: 'Language Learning',
  my_persian_poem_bot: 'Persian Poetry',
  my_persian_date_bot: 'Solar Hijri Calendar',
  what_my_weather_bot: 'Weather',
  my_unit_convert_bot: 'Unit Converter',
  my_font_changer_bot: 'Font Changer',
  my_unknown_message_bot: 'Anonymous Message',
};

const TELEGRAM_CHANNEL_NAMES: Record<string, string> = {
  griphin_meme: 'Funny Memes',
  griphin_prompt: 'AI Prompts',
  griphin_proxy: 'Telegram Proxy',
  griphin_poem: 'Persian Poetry',
  karam97_dev: 'Tech News',
  karamtravel: 'Travel Journal',
};

const ENGLISH_FOOTER = `Designed by <a
      class="text-secondary" style="color: #8d3bff" href="https://mhkarami97.ir"
      target="_blank"
      rel="noreferrer"
    >Mohammad Hossein Karami</a>`;

type LinkedItem = { name: string; imageUrl: string; link: string };

function localizeLinkedItems(
  items: LinkedItem[] | undefined,
): LinkedItem[] | undefined {
  if (!items) return items;
  return items.map((item) => {
    const translation = getEnglishProductByLink(item.link);
    return translation ? { ...item, name: translation.name } : item;
  });
}

function localizeInternalPath(value: string): string {
  if (value === '/') return '/en';
  if (
    /^\/(?:p|product|app|project)\//.test(value) ||
    value === '/apps' ||
    value === '/websites' ||
    value === '/extensions' ||
    value === '/software' ||
    value === '/jetbrains' ||
    value === '/nuget' ||
    value === '/contact' ||
    value === '/resume' ||
    value === '/privacy'
  ) {
    return `/en${value}`;
  }
  return value;
}

/** Recursively prefixes internal route links with `/en`. */
function deepLocalizeLinks<T>(value: T): T {
  if (typeof value === 'string') {
    return localizeInternalPath(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepLocalizeLinks(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      // `base` is the asset base path, not a navigable route.
      result[key] = key === 'base' ? item : deepLocalizeLinks(item);
    }
    return result as T;
  }
  return value;
}

/**
 * Returns a copy of the site config with all user-facing text localized.
 * Persian returns the original object untouched.
 */
export function localizeConfig(config: Config, language: Language): Config {
  if (language === 'fa') return config;

  const localized = JSON.parse(JSON.stringify(config)) as Config;

  localized.seo = {
    ...localized.seo,
    title: 'Mohammad Hossein Karami | Senior Software Engineer',
    description:
      'Mohammad Hossein Karami — senior software engineer, full-stack .NET developer, and builder of practical web apps, open-source packages, and developer tools.',
  };

  localized.footer = ENGLISH_FOOTER;

  if (localized.projects?.external) {
    localized.projects.external.projects = (
      localized.projects.external.projects || []
    ).map((project) => {
      const translation = getEnglishProductByLink(project.link);
      return translation
        ? {
            ...project,
            title: translation.name,
            description: translation.shortDescription,
          }
        : project;
    });
  }

  const sections = [
    localized.apps,
    localized.games,
    localized.nuget,
    localized.npm,
    localized.jetbrains,
    localized.software,
    localized.browserExtensions,
  ];

  for (const section of sections) {
    if (!section?.items) continue;
    section.items = localizeLinkedItems(section.items as LinkedItem[]) || [];
  }

  if (localized.telegramBots?.items) {
    localized.telegramBots.items = localized.telegramBots.items.map((item) => ({
      ...item,
      name: TELEGRAM_BOT_NAMES[item.id] || item.name,
    }));
  }

  if (localized.telegramChannels?.items) {
    localized.telegramChannels.items = localized.telegramChannels.items.map(
      (item) => ({
        ...item,
        name: TELEGRAM_CHANNEL_NAMES[item.id] || item.name,
      }),
    );
  }

  return deepLocalizeLinks(localized);
}
