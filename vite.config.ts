import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import CONFIG from './gitprofile.config';
import { createHtmlPlugin } from 'vite-plugin-html';

type Language = 'fa' | 'en';

type StaticPage = {
  /** Path without language prefix, e.g. `/contact`. */
  path: string;
  schemaType: string;
  fa: { title: string; description: string; back: string };
  en: { title: string; description: string; back: string };
};

const SITE_URL = 'https://mhkarami97.ir';

const STATIC_PAGES: StaticPage[] = [
  {
    path: '/apps',
    schemaType: 'CollectionPage',
    fa: {
      title: 'اپلیکیشن‌ها و ابزارها | محمد حسین کرمی',
      description:
        'فهرست کامل اپلیکیشن‌های محمد حسین کرمی با جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک دریافت روی هر اپ کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'Apps & Tools | Mohammad Hossein Karami',
      description:
        'Browse all apps by Mohammad Hossein Karami with category filters and search; open any app to see details, screenshots, and download links.',
      back: 'Back to home',
    },
  },
  {
    path: '/websites',
    schemaType: 'CollectionPage',
    fa: {
      title: 'وب‌سایت‌ها و پروژه‌های وب | محمد حسین کرمی',
      description:
        'فهرست وب‌سایت‌ها و پروژه‌های وب محمد حسین کرمی با جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک هر سایت روی آن کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'Websites & Web Projects | Mohammad Hossein Karami',
      description:
        'Browse websites and web projects by Mohammad Hossein Karami with search and category filters; open any site to see details, screenshots, and its link.',
      back: 'Back to home',
    },
  },
  {
    path: '/extensions',
    schemaType: 'CollectionPage',
    fa: {
      title: 'افزونه‌های مرورگر | محمد حسین کرمی',
      description:
        'فهرست افزونه‌های مرورگر محمد حسین کرمی برای Chrome و Edge با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر افزونه کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'Browser Extensions | Mohammad Hossein Karami',
      description:
        'Browse browser extensions by Mohammad Hossein Karami for Chrome and Edge with search and category filters; open any extension for details, screenshots, and install link.',
      back: 'Back to home',
    },
  },
  {
    path: '/software',
    schemaType: 'CollectionPage',
    fa: {
      title: 'نرم‌افزارها | محمد حسین کرمی',
      description:
        'فهرست نرم‌افزارهای ویندوزی محمد حسین کرمی با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک دریافت روی هر نرم‌افزار کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'Software | Mohammad Hossein Karami',
      description:
        'Browse Windows software by Mohammad Hossein Karami with search and category filters; open any app to see details, screenshots, and download link.',
      back: 'Back to home',
    },
  },
  {
    path: '/jetbrains',
    schemaType: 'CollectionPage',
    fa: {
      title: 'افزونه‌های Rider و JetBrains | محمد حسین کرمی',
      description:
        'فهرست افزونه‌های JetBrains و Rider محمد حسین کرمی با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر افزونه کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'Rider & JetBrains Extensions | Mohammad Hossein Karami',
      description:
        'Browse JetBrains and Rider extensions by Mohammad Hossein Karami with search and category filters; open any extension for details, screenshots, and install link.',
      back: 'Back to home',
    },
  },
  {
    path: '/nuget',
    schemaType: 'CollectionPage',
    fa: {
      title: 'پکیج‌های NuGet | محمد حسین کرمی',
      description:
        'فهرست پکیج‌های NuGet محمد حسین کرمی برای .NET و C# با امکان جستجو و فیلتر دسته‌بندی؛ برای مشاهده جزئیات، تصاویر و لینک نصب روی هر پکیج کلیک کنید.',
      back: 'بازگشت',
    },
    en: {
      title: 'NuGet Packages | Mohammad Hossein Karami',
      description:
        'Browse NuGet packages by Mohammad Hossein Karami for .NET and C# with search and category filters; open any package for details, screenshots, and install link.',
      back: 'Back to home',
    },
  },
  {
    path: '/contact',
    schemaType: 'ContactPage',
    fa: {
      title: 'تماس با من و گزارش مشکل | محمد حسین کرمی',
      description:
        'فرم تماس، گزارش باگ، پیشنهاد ویژگی جدید و درخواست همکاری با محمد حسین کرمی.',
      back: 'بازگشت',
    },
    en: {
      title: 'Contact me and report an issue | Mohammad Hossein Karami',
      description:
        'Contact form, bug reports, feature requests, and collaboration inquiries for Mohammad Hossein Karami.',
      back: 'Back to home',
    },
  },
  {
    path: '/privacy',
    schemaType: 'WebPage',
    fa: {
      title: 'سیاست حفظ حریم خصوصی | محمد حسین کرمی',
      description:
        'سیاست حفظ حریم خصوصی برنامه‌های منتشرشده توسط محمد حسین کرمی؛ داده‌ها به‌صورت محلی روی دستگاه شما ذخیره می‌شوند.',
      back: 'بازگشت',
    },
    en: {
      title: 'Privacy Policy | Mohammad Hossein Karami',
      description:
        'Privacy Policy for the apps published by Mohammad Hossein Karami. All data is stored locally on your device.',
      back: 'Back to home',
    },
  },
  {
    path: '/resume',
    schemaType: 'ProfilePage',
    fa: {
      title: 'رزومه محمد حسین کرمی | Senior Software Engineer',
      description:
        'رزومه محمد حسین کرمی، برنامه‌نویس ارشد نرم‌افزار و توسعه‌دهنده فول‌استک .NET؛ سابقه رهبری تیم، معماری نرم‌افزار و ساخت محصولات وب.',
      back: 'بازگشت',
    },
    en: {
      title: 'Mohammad Hossein Karami | Senior Software Engineer',
      description:
        'Resume of Mohammad Hossein Karami, senior software engineer and full-stack .NET developer with experience in team leadership, software architecture, and building web products.',
      back: 'Back to home',
    },
  },
];

function replaceHead(
  html: string,
  {
    title,
    description,
    url,
    language,
    schemaType,
  }: {
    title: string;
    description: string;
    url: string;
    language: Language;
    schemaType: string;
  },
): string {
  const dir = language === 'fa' ? 'rtl' : 'ltr';

  const faUrl = url.replace('/en/', '/').replace(/\/en$/, '/');

  const enUrl =
    faUrl === `${SITE_URL}/`
      ? `${SITE_URL}/en/`
      : faUrl.replace(SITE_URL, `${SITE_URL}/en`);

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    url,
    name: title,
    description,
    inLanguage: language,
    ...(schemaType === 'ProfilePage'
      ? {
          mainEntity: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name:
              language === 'fa' ? 'محمد حسین کرمی' : 'Mohammad Hossein Karami',
          },
        }
      : {}),
  };

  const schema = JSON.stringify(schemaData).replace(/</g, '\\u003c');

  return html
    .replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*\/?>/g, '')
    .replace(/<html[^>]*>/, `<html lang="${language}" dir="${dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="title"[^>]*\/?>/,
      `<meta name="title" content="${title}" />`,
    )
    .replace(
      /<meta itemprop="name"[^>]*\/?>/,
      `<meta itemprop="name" content="${title}" />`,
    )
    .replace(
      /<meta itemprop="description"[^>]*\/?>/,
      `<meta itemprop="description" content="${description}" />`,
    )
    .replace(
      /<meta name="description"[^>]*\/?>/,
      `<meta name="description" content="${description}" data-rh="true" />`,
    )
    .replace(
      /<link rel="canonical"[^>]*\/?>/,
      `<link rel="canonical" href="${url}" data-rh="true" />
      <link rel="alternate" hreflang="fa" href="${faUrl}" data-rh="true" />
      <link rel="alternate" hreflang="en" href="${enUrl}" data-rh="true" />
      <link rel="alternate" hreflang="x-default" href="${faUrl}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:url"[^>]*\/?>/,
      `<meta property="og:url" content="${url}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:title"[^>]*\/?>/,
      `<meta property="og:title" content="${title}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:description"[^>]*\/?>/,
      `<meta property="og:description" content="${description}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:type"[^>]*\/?>/,
      `<meta property="og:type" content="website" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:locale:alternate"[^>]*\/?>/,
      `<meta property="og:locale:alternate" content="${language === 'fa' ? 'en_US' : 'fa_IR'}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:locale"(?!:)[^>]*\/?>/,
      `<meta property="og:locale" content="${language === 'fa' ? 'fa_IR' : 'en_US'}" data-rh="true" />`,
    )
    .replace(
      /<meta property="og:image:alt"[^>]*\/?>/,
      `<meta property="og:image:alt" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:image:alt"[^>]*\/?>/,
      `<meta name="twitter:image:alt" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:title"[^>]*\/?>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:description"[^>]*\/?>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${schema}</script>`,
    );
}

function staticPagesPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'bilingual-static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;
      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

      for (const page of STATIC_PAGES) {
        for (const language of ['fa', 'en'] as Language[]) {
          const content = page[language];
          const prefix = language === 'en' ? '/en' : '';
          const url = `${SITE_URL}${prefix}${page.path}/`;
          const dir = language === 'fa' ? 'rtl' : 'ltr';
          const rootFallback = `<div id="root"><main dir="${dir}" style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:Vazirmatn,sans-serif"><h1>${content.title}</h1><p>${content.description}</p><p><a href="${prefix || '/'}">${content.back}</a></p></main></div>`;

          const html = replaceHead(baseHtml, {
            title: content.title,
            description: content.description,
            url,
            language,
            schemaType: page.schemaType,
          }).replace(/<div id="root">[\s\S]*?<\/div>/, rootFallback);

          const targetDir = path.join(
            outDir,
            ...(language === 'en' ? ['en'] : []),
            ...page.path.split('/').filter(Boolean),
          );
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
        }
      }
    },
  };
}

function englishHomePagePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'english-home-page',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;
      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

      const title = 'Mohammad Hossein Karami | Senior Software Engineer';
      const description =
        'Mohammad Hossein Karami — senior software engineer, full-stack .NET developer, and builder of practical web apps, open-source packages, and developer tools.';
      const url = `${SITE_URL}/en/`;

      const fallback = `<div id="root"><main dir="ltr" style="max-width:960px;margin:0 auto;padding:24px 16px;font-family:Vazirmatn,sans-serif"><header><h1>Mohammad Hossein Karami</h1><p>Senior software engineer (.NET / C#, SQL, Angular, Vue.js) building web apps, PWAs, free tools, and open-source packages.</p></header><section><h2>Projects and web apps</h2><ul><li><a href="/en/p/mhk.webtools/">Web Toolbox (ai.mhkarami97.ir)</a></li><li><a href="/en/p/mhk.sport/">Fitness (sport.mhkarami97.ir)</a></li><li><a href="/en/p/mhk.calender/">Smart Solar Calendar (calender.mhkarami97.ir)</a></li><li><a href="/en/p/mhk.shirdalmarket/">Shirdal Market (shirdalmarket.ir)</a></li><li><a href="/en/p/mhk.finance/">Finance Manager (finance.mhkarami97.ir)</a></li><li><a href="/en/p/mhk.task/">Task Manager (task.mhkarami97.ir)</a></li></ul></section><nav><a href="/en/contact/">Contact me</a> | <a href="/en/privacy/">Privacy</a></nav></main></div>`;

      const html = replaceHead(baseHtml, {
        title,
        description,
        url,
        language: 'en',
        schemaType: 'ProfilePage',
      })
        .replace(/<div id="root">[\s\S]*?<\/div>/, fallback)
        .replace(/"inLanguage":\s*"fa"/g, '"inLanguage": "en"')
        .replace(
          /"url":\s*"https:\/\/mhkarami97\.ir\/"/g,
          '"url": "https://mhkarami97.ir/en/"',
        );

      const enDir = path.join(outDir, 'en');
      fs.mkdirSync(enDir, { recursive: true });
      fs.writeFileSync(path.join(enDir, 'index.html'), html, 'utf-8');
    },
  };
}

function appBannerVersionPlugin(): Plugin {
  let root = process.cwd();

  const buildVersionScript = () => {
    const widgetPath = path.resolve(
      root,
      'public/widgets/app-banner.widget.js',
    );
    const version = createHash('sha256')
      .update(fs.readFileSync(widgetPath))
      .digest('hex')
      .slice(0, 12);
    return `(window.__mhkaramiAppBannerVersion||function(){})(${JSON.stringify(version)});`;
  };

  return {
    name: 'app-banner-version',
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (pathname !== '/widgets/app-banner.version.js') return next();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(buildVersionScript());
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'widgets/app-banner.version.js',
        source: buildVersionScript(),
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: CONFIG.base || '/',
  plugins: [
    react(),
    createHtmlPlugin({
      inject: {
        data: {
          metaTitle: CONFIG.seo.title,
          metaDescription: CONFIG.seo.description,
          metaImageURL: CONFIG.seo.imageURL,
        },
      },
    }),
    staticPagesPlugin(),
    englishHomePagePlugin(),
    appBannerVersionPlugin(),
    ...(CONFIG.enablePWA
      ? [
          VitePWA({
            registerType: 'autoUpdate',
            workbox: {
              navigateFallback: undefined,
              // Keep HTML out of the precache so pages are fetched fresh from the
              // network (and cached at runtime) instead of freezing at deploy time.
              globPatterns: ['**/*.{js,css}'],
              runtimeCaching: [
                {
                  // Match trailing-slash and explicit .html navigations only.
                  // Extensionless URLs (e.g. /p/foo) hit a GitHub Pages 301 to
                  // /p/foo/; matching those would return a redirected response.
                  urlPattern: ({ request, url }) =>
                    request.mode === 'navigate' &&
                    (url.pathname.endsWith('/') ||
                      url.pathname.endsWith('.html')),
                  handler: 'NetworkFirst',
                  options: {
                    cacheName: 'pages',
                    networkTimeoutSeconds: 3,
                    expiration: {
                      maxEntries: 100,
                      maxAgeSeconds: 7 * 24 * 60 * 60,
                    },
                    cacheableResponse: { statuses: [200] },
                  },
                },
              ],
            },
            includeAssets: ['logo.png'],
            manifest: {
              name: CONFIG.seo.title,
              short_name: 'mhkarami97',
              description: CONFIG.seo.description,
              lang: 'fa',
              dir: 'rtl',
              icons: [
                {
                  src: 'logo.png',
                  sizes: '64x64 32x32 24x24 16x16 192x192 512x512',
                  type: 'image/png',
                },
              ],
            },
          }),
        ]
      : []),
  ],
  define: {
    CONFIG: CONFIG,
  },
});
