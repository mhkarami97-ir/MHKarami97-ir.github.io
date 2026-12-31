import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { Resvg } from '@resvg/resvg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const SITE_URL = 'https://mhkarami97.ir';

function normalizeSitePath(routePath) {
  const withLeadingSlash = routePath.startsWith('/')
    ? routePath
    : `/${routePath}`;
  return withLeadingSlash === '/'
    ? '/'
    : `${withLeadingSlash.replace(/\/+$/, '')}/`;
}

function toSiteUrl(routePath) {
  return `${SITE_URL}${normalizeSitePath(routePath)}`;
}

const productsTsPath = path.join(rootDir, 'src', 'data', 'products.ts');
const productsTs = fs.readFileSync(productsTsPath, 'utf-8');

const match = productsTs.match(
  /export const PRODUCTS: ProductConfig\[\] = (\[[\s\S]*?\]);/,
);
if (!match) {
  console.error('Failed to parse PRODUCTS from products.ts');
  process.exit(1);
}

// Evaluate JS object literal safely
const products = vm.runInNewContext(match[1]);
const productsEn = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, 'src', 'data', 'products-en.json'),
    'utf-8',
  ),
);
const extensionPrivacy = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, 'src', 'data', 'extension-privacy.json'),
    'utf-8',
  ),
);
console.log(
  `[generate-static] Loaded ${products.length} products (fa) and ${
    Object.keys(productsEn).length
  } translations (en)`,
);

const publicDir = path.join(rootDir, 'public');
const pDir = path.join(publicDir, 'p');
const enPDir = path.join(publicDir, 'en', 'p');
const ogDir = path.join(publicDir, 'og');
fs.mkdirSync(pDir, { recursive: true });
fs.mkdirSync(enPDir, { recursive: true });
fs.mkdirSync(ogDir, { recursive: true });

function generateOgImage(product) {
  const iconAbsPath = path.join(publicDir, product.icon.replace(/^\/+/, ''));
  const iconBase64 = fs.readFileSync(iconAbsPath).toString('base64');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#090d1a" />
      <stop offset="0.5" stop-color="#13122a" />
      <stop offset="1" stop-color="#1c1038" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="55%">
      <stop offset="0" stop-color="#8d3bff" stop-opacity="0.5" />
      <stop offset="0.55" stop-color="#6f48ff" stop-opacity="0.16" />
      <stop offset="1" stop-color="#6f48ff" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" width="52" height="52" patternUnits="userSpaceOnUse">
      <path d="M 52 0 L 0 0 0 52" fill="none" stroke="#ffffff" stroke-opacity="0.055" stroke-width="1" />
    </pattern>
    <radialGradient id="frameFill" cx="50%" cy="35%" r="75%">
      <stop offset="0" stop-color="#2a2445" />
      <stop offset="1" stop-color="#12101f" />
    </radialGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a78bfa" stop-opacity="0.85" />
      <stop offset="1" stop-color="#38bdf8" stop-opacity="0.25" />
    </linearGradient>
    <filter id="frameShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="22" stdDeviation="28" flood-color="#000000" flood-opacity="0.55" />
    </filter>
    <clipPath id="iconClip">
      <rect x="474" y="189" width="252" height="252" rx="54" />
    </clipPath>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#grid)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <circle cx="600" cy="315" r="216" fill="none" stroke="#a78bfa" stroke-opacity="0.14" stroke-width="1.5" />
  <circle cx="600" cy="315" r="264" fill="none" stroke="#a78bfa" stroke-opacity="0.07" stroke-width="1.5" />
  <g filter="url(#frameShadow)">
    <rect x="450" y="165" width="300" height="300" rx="68" fill="url(#frameFill)" stroke="url(#ring)" stroke-width="2.5" />
  </g>
  <image href="data:image/png;base64,${iconBase64}" x="474" y="189" width="252" height="252" preserveAspectRatio="xMidYMid meet" clip-path="url(#iconClip)" />
  <text x="600" y="566" text-anchor="middle" font-family="Tahoma, Segoe UI, sans-serif" font-size="22" letter-spacing="1" fill="#cbd5e1" fill-opacity="0.55">mhkarami97.ir</text>
</svg>`;
  const png = new Resvg(svg).render().asPng();
  fs.writeFileSync(path.join(ogDir, `${product.id}.png`), png);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function localizeProduct(product, language) {
  if (language === 'fa') return product;
  const translation = productsEn[product.id];
  if (!translation) return product;

  return {
    ...product,
    name: translation.name,
    title: translation.title,
    category: translation.category,
    shortDescription: translation.shortDescription,
    fullDescription: translation.fullDescription,
    features: translation.features,
    tags: translation.tags,
  };
}

function resolveLastModDate() {
  if (process.env.SITEMAP_LASTMOD) return process.env.SITEMAP_LASTMOD;
  try {
    const commitDate = execFileSync('git', ['log', '-1', '--format=%cs'], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(commitDate)) return commitDate;
  } catch {
    // Fall back to the build date when git history is unavailable.
  }
  return new Date().toISOString().slice(0, 10);
}

const lastModDate = resolveLastModDate();

const LABELS = {
  fa: {
    home: 'خانه',
    back: 'بازگشت',
    language: 'زبان',
    darkMode: 'حالت تیره',
    lightMode: 'حالت روشن',
    features: 'ویژگی‌ها و قابلیت‌های کلیدی',
    featuresCount: (n) => `${n} ویژگی`,
    screenshots: 'تصاویر و پیش‌نمایش محیط برنامه',
    screenshotsCount: (n) => `${n} تصویر`,
    about: (name) => `درباره و معرفی کامل ${name}`,
    security: '🛡️ تضمین امنیت',
    author: '👤 محمد حسین کرمی',
    category: 'دسته‌بندی:',
    license: 'مجوز:',
    licenseValue: 'کاملاً رایگان برای عموم کاربران',
    developer: 'توسعه‌دهنده:',
    designedBy: 'طراحی و توسعه توسط',
    reportIssue: 'گزارش مشکل یا پیشنهاد قابلیت جدید برای این محصول',
    reportIssueQuery: (name) => `گزارش مشکل یا پیشنهاد درباره ${name}`,
    authorName: 'محمد حسین کرمی',
    appBadge: 'PWA / وب‌اپلیکیشن',
    mainImageAlt: (name) => `${name} - تصویر اصلی`,
    imageAlt: (name, index) => `${name} - تصویر ${index}`,
    metaAuthor: 'محمد حسین کرمی | Mohammad Hossein Karami',
    siteName: 'محمد حسین کرمی',
    htmlLang: 'fa',
    dir: 'rtl',
    locale: 'fa_IR',
    alternateLocale: 'en_US',
    inLanguage: 'fa',
    androidSub: 'دریافت نسخه اندروید',
    androidMain: 'دانلود از کافه بازار',
    iosSub: 'اجرا در وب، آیفون و دسکتاپ',
    iosMain: 'نسخه تحت وب',
    jetbrainsMain: 'دریافت از JetBrains Marketplace',
    jetbrainsSub: 'افزونه رسمی محیط توسعه Rider و IntelliJ',
    windowsMain: 'دانلود مستقیم برای ویندوز',
    windowsSub: 'نسخه رسمی ویندوز (GitHub Releases)',
    nugetMain: 'مشاهده در مخزن NuGet Gallery',
    nugetSub: 'نصب با دستور dotnet add package',
    npmMain: 'مشاهده در مخزن npm Registry',
    npmSub: 'نصب با دستور npm i',
    edgeMain: 'دریافت از Microsoft Edge Add-ons',
    edgeSub: 'افزونه مرورگر برای Edge',
    chromeMain: 'دریافت از Chrome Web Store',
    chromeSub: 'افزونه مرورگر برای Chrome',
    chromeComingSoon: 'به‌زودی',
    botMain: 'ورود به ربات در تلگرام',
    botSub: 'اجرا و استفاده رایگان در تلگرام',
    websiteMain: 'ورود به وب‌سایت رسمی',
    websiteSub: 'مشاهده آنلاین در مرورگر',
    defaultMain: 'مشاهده و استفاده از محصول',
    defaultSub: 'لینک مستقیم به صفحه محصول',
    privacyPolicy: 'سیاست حفظ حریم خصوصی',
    privacyBadge: 'سیاست حفظ حریم خصوصی افزونه',
    privacyLastUpdated: 'آخرین به‌روزرسانی:',
    privacyBackToProduct: 'بازگشت به صفحه افزونه',
    privacyFooterRights: '© ۱۴۰۵ محمد حسین کرمی. همه حقوق محفوظ است.',
    privacyAuthorName: 'محمد حسین کرمی',
  },
  en: {
    home: 'Home',
    back: 'Back to home',
    language: 'Language',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    features: 'Key features and capabilities',
    featuresCount: (n) => `${n} features`,
    screenshots: 'Screenshots and app preview',
    screenshotsCount: (n) => `${n} images`,
    about: (name) => `About ${name}`,
    security: '🛡️ Security guaranteed',
    author: '👤 Mohammad Hossein Karami',
    category: 'Category:',
    license: 'License:',
    licenseValue: 'Completely free for all users',
    developer: 'Developer:',
    designedBy: 'Designed by',
    reportIssue: 'Report an issue or suggest a new feature for this product',
    reportIssueQuery: (name) => `Report an issue or suggestion about ${name}`,
    authorName: 'Mohammad Hossein Karami',
    appBadge: 'PWA / Web app',
    mainImageAlt: (name) => `${name} - main image`,
    imageAlt: (name, index) => `${name} - image ${index}`,
    metaAuthor: 'Mohammad Hossein Karami',
    siteName: 'Mohammad Hossein Karami',
    htmlLang: 'en',
    dir: 'ltr',
    locale: 'en_US',
    alternateLocale: 'fa_IR',
    inLanguage: 'en',
    androidSub: 'Get the Android version',
    androidMain: 'Download from Cafe Bazaar',
    iosSub: 'Run on the web, iPhone, and desktop',
    iosMain: 'Web version',
    jetbrainsMain: 'Get it on JetBrains Marketplace',
    jetbrainsSub: 'Official plugin for Rider and IntelliJ',
    windowsMain: 'Download for Windows',
    windowsSub: 'Official Windows release (GitHub Releases)',
    nugetMain: 'View on NuGet Gallery',
    nugetSub: 'Install with dotnet add package',
    npmMain: 'View on npm Registry',
    npmSub: 'Install with npm i',
    edgeMain: 'Get it from Microsoft Edge Add-ons',
    edgeSub: 'Browser extension for Edge',
    chromeMain: 'Get it from Chrome Web Store',
    chromeSub: 'Browser extension for Chrome',
    chromeComingSoon: 'Coming soon',
    botMain: 'Open the Telegram bot',
    botSub: 'Free to use on Telegram',
    websiteMain: 'Visit the official website',
    websiteSub: 'View it online in your browser',
    defaultMain: 'View and use the product',
    defaultSub: 'Direct link to the product page',
    privacyPolicy: 'Privacy Policy',
    privacyBadge: 'Extension Privacy Policy',
    privacyLastUpdated: 'Last updated:',
    privacyBackToProduct: 'Back to extension page',
    privacyFooterRights:
      '© 2026 Mohammad Hossein Karami. All rights reserved.',
    privacyAuthorName: 'Mohammad Hossein Karami',
  },
};

function buildActionButtons(product, language) {
  const labels = LABELS[language];
  let html = '';

  if (product.type === 'app') {
    if (product.links && product.links.android) {
      html += `
        <a href="${escapeHtml(product.links.android)}" target="_blank" rel="noopener noreferrer" class="btn-action btn-primary-action">
          <span class="btn-sub">${labels.androidSub}</span>
          <span class="btn-main">${labels.androidMain}</span>
        </a>`;
    }
    if (product.links && product.links.ios) {
      html += `
        <a href="${escapeHtml(product.links.ios)}" target="_blank" rel="noopener noreferrer" class="btn-action btn-secondary-action">
          <span class="btn-sub">${labels.iosSub}</span>
          <span class="btn-main">${labels.iosMain}</span>
        </a>`;
    }
    return html;
  }

  if (!product.links || !product.links.direct) return html;

  const direct = product.links.direct;
  const cat = product.category || '';
  const lowerCat = cat.toLowerCase();
  let mainLabel = labels.defaultMain;
  let subLabel = labels.defaultSub;
  let btnStyleClass = 'btn-primary-action';

  if (cat.includes('JetBrains') || direct.includes('jetbrains.com')) {
    mainLabel = labels.jetbrainsMain;
    subLabel = labels.jetbrainsSub;
    btnStyleClass = 'btn-neutral-action';
  } else if (
    cat.includes('ویندوز') ||
    lowerCat.includes('windows') ||
    (direct.includes('github.com') && direct.includes('/releases'))
  ) {
    mainLabel = labels.windowsMain;
    subLabel = labels.windowsSub;
    btnStyleClass = 'btn-primary-action';
  } else if (cat.includes('NuGet') || direct.includes('nuget.org')) {
    mainLabel = labels.nugetMain;
    subLabel = labels.nugetSub;
    btnStyleClass = 'btn-primary-action';
  } else if (cat.includes('NPM') || direct.includes('npmjs.com')) {
    mainLabel = labels.npmMain;
    subLabel = labels.npmSub;
    btnStyleClass = 'btn-primary-action';
  } else if (
    cat.includes('مرورگر') ||
    lowerCat.includes('browser') ||
    direct.includes('microsoftedge.com') ||
    direct.includes('chrome.google.com')
  ) {
    mainLabel = labels.edgeMain;
    subLabel = labels.edgeSub;
    btnStyleClass = 'btn-primary-action';
  } else if (
    product.type === 'bot' ||
    direct.includes('t.me') ||
    direct.includes('telegram.me')
  ) {
    mainLabel = labels.botMain;
    subLabel = labels.botSub;
    btnStyleClass = 'btn-info-action';
  } else if (
    product.type === 'website' ||
    cat.includes('سایت') ||
    cat.includes('وب') ||
    lowerCat.includes('website')
  ) {
    mainLabel = labels.websiteMain;
    subLabel = labels.websiteSub;
    btnStyleClass = 'btn-primary-action';
  }

  html += `
      <a href="${escapeHtml(direct)}" target="_blank" rel="noopener noreferrer" class="btn-action ${btnStyleClass}">
        <span class="btn-sub">${subLabel}</span>
        <span class="btn-main">${mainLabel}</span>
      </a>`;

  if (product.type === 'extension') {
    const chromeUrl = product.links.chrome || '';
    if (chromeUrl) {
      html += `
      <a href="${escapeHtml(chromeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-action btn-neutral-action">
        <span class="btn-sub">${labels.chromeSub}</span>
        <span class="btn-main">${labels.chromeMain}</span>
      </a>`;
    } else {
      html += `
      <span class="btn-action btn-neutral-action is-disabled" aria-disabled="true" title="${labels.chromeComingSoon}">
        <span class="btn-sub">${labels.chromeComingSoon}</span>
        <span class="btn-main">${labels.chromeMain}</span>
      </span>`;
    }
  }
  return html;
}

function buildFeatures(product, language) {
  const labels = LABELS[language];
  if (!product.features || product.features.length === 0) return '';

  return `
      <section class="section-card">
        <div class="section-header">
          <h2 class="section-title">${labels.features}</h2>
          <span class="badge-count">${labels.featuresCount(product.features.length)}</span>
        </div>
        <div class="features-grid">
          ${product.features
            .map(
              (feature) =>
                `<div class="feature-item"><span class="check">✓</span><span>${escapeHtml(feature)}</span></div>`,
            )
            .join('')}
        </div>
      </section>`;
}

function buildScreenshots(product, language) {
  const labels = LABELS[language];
  if (!product.screenshots || product.screenshots.length === 0) return '';
  const name = escapeHtml(product.name);

  return `
      <section class="section-card screenshot-section">
        <div class="section-header">
          <div class="window-controls">
            <span class="dot dot-red"></span>
            <span class="dot dot-yellow"></span>
            <span class="dot dot-green"></span>
          </div>
          <h2 class="section-title">${labels.screenshots}</h2>
          <span class="badge-count">${labels.screenshotsCount(product.screenshots.length)}</span>
        </div>
        <div class="preview-box">
          <img src="${product.screenshots[0]}" alt="${labels.mainImageAlt(name)}" class="main-preview-img" loading="eager" />
        </div>
        ${
          product.screenshots.length > 1
            ? `<div class="screenshots-scroll">
                ${product.screenshots
                  .map(
                    (screenshot, index) =>
                      `<img src="${screenshot}" alt="${labels.imageAlt(name, index + 1)}" class="screenshot-img" loading="lazy" />`,
                  )
                  .join('')}
              </div>`
            : ''
        }
      </section>`;
}

function buildDescription(product, language) {
  const labels = LABELS[language];
  if (!product.fullDescription) return '';
  const name = escapeHtml(product.name);
  const category = escapeHtml(product.category);

  const paragraphs = product.fullDescription
    .split('\n\n')
    .map((para) => {
      const trimmed = para.trim();
      if (!trimmed) return '';
      const lines = trimmed.split('\n');
      const isList =
        lines.length > 1 &&
        lines.every(
          (line) =>
            line.trim().startsWith('-') ||
            line.trim().startsWith('•') ||
            line.trim().startsWith('*') ||
            /^\d+\./.test(line.trim()),
        );
      if (isList) {
        return `<ul class="desc-list">${lines
          .map(
            (line) =>
              `<li><span class="bullet">◆</span><span>${escapeHtml(
                line.replace(/^[-•*]|\d+\./, '').trim(),
              )}</span></li>`,
          )
          .join('')}</ul>`;
      }
      return `<p>${escapeHtml(trimmed).replace(/\n/g, '<br/>')}</p>`;
    })
    .filter(Boolean)
    .join('');

  return `
      <section class="section-card">
        <div class="section-header">
          <h2 class="section-title">${labels.about(name)}</h2>
          <div class="header-badges">
            <span>${labels.security}</span>
            <span>•</span>
            <span>${labels.author}</span>
          </div>
        </div>
        <div class="description-body">${paragraphs}</div>
        <div class="desc-footer">
          <div><strong>${labels.category}</strong> ${category}</div>
          <div><strong>${labels.license}</strong> ${labels.licenseValue}</div>
          <div><strong>${labels.developer}</strong> <a href="https://mhkarami97.ir">${labels.authorName}</a></div>
        </div>
      </section>`;
}

const PRIVACY_EMAIL = 'mhkarami97@gmail.com';

function formatPrivacyInline(text) {
  return escapeHtml(text)
    .replace(
      /\{email\}/g,
      `<a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>`,
    )
    .replace(
      /\{site\}/g,
      `<a href="${SITE_URL}" target="_blank" rel="noreferrer">${SITE_URL}</a>`,
    );
}

function renderExtensionPrivacyPage(slug, language) {
  const record = extensionPrivacy[slug];
  const content = record[language];
  const labels = LABELS[language];
  const isEnglish = language === 'en';
  const prefix = isEnglish ? '/en' : '';
  const canonicalUrl = toSiteUrl(`${prefix}/privacy/${slug}`);
  const faUrl = toSiteUrl(`/privacy/${slug}`);
  const enUrl = toSiteUrl(`/en/privacy/${slug}`);
  const product = products.find((item) => item.id === slug);
  const productName = product ? localizeProduct(product, language).name : slug;
  const backHref = `${prefix}/p/${slug}/`;
  const switchHref = isEnglish ? `/privacy/${slug}/` : `/en/privacy/${slug}/`;
  const escapedTitle = escapeHtml(content.title);
  const metaDesc = escapeHtml(content.metaDescription);
  const fullTitle = `${escapedTitle} | ${labels.authorName}`;

  const sectionsHtml = content.sections
    .map((section, index) => {
      const paragraphs = (section.paragraphs || [])
        .map((paragraph) => `<p>${formatPrivacyInline(paragraph)}</p>`)
        .join('');
      const bullets =
        section.bullets && section.bullets.length > 0
          ? `<ul>${section.bullets
              .map((bullet) => `<li>${formatPrivacyInline(bullet)}</li>`)
              .join('')}</ul>`
          : '';
      return `
        <section class="policy-section">
          <h2 class="section-title"><span class="section-number">${index + 1}</span><span>${escapeHtml(section.title)}</span></h2>
          <div class="section-body">${paragraphs}${bullets}</div>
        </section>`;
    })
    .join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: content.title,
    description: content.metaDescription,
    url: canonicalUrl,
    inLanguage: language,
  };

  return `<!doctype html>
<html lang="${labels.htmlLang}" dir="${labels.dir}" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script>
      (function () {
        try {
          var storedTheme = localStorage.getItem('gitprofile-theme');
          document.documentElement.setAttribute(
            'data-theme',
            storedTheme === 'dark' ? 'dark' : 'light',
          );
        } catch (error) {
          document.documentElement.setAttribute('data-theme', 'light');
        }
      })();
    </script>
    <title>${fullTitle}</title>
    <meta name="description" content="${metaDesc}" />
    <meta name="author" content="${labels.metaAuthor}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="fa" href="${faUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${faUrl}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${escapedTitle}" />
    <meta property="og:description" content="${metaDesc}" />
    <meta property="og:locale" content="${labels.locale}" />
    <meta property="og:locale:alternate" content="${labels.alternateLocale}" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" href="/logo.png" />
    <link rel="stylesheet" href="/fonts/Vazirmatn-font-face.css" />
    <script type="application/ld+json">
      ${JSON.stringify(jsonLd)}
    </script>
    <style>
      :root {
        --primary: #6f48ff;
        --primary-fill: #6f48ff;
        --bg-page: #f2f3f8;
        --bg-card: #ffffff;
        --text: #2a2730;
        --border: #e2e4ed;
        --muted: #555;
        --muted-2: #666;
        --muted-3: #777;
        --surface: #f8f9fc;
        --surface-2: #f0f1f5;
        --primary-soft: rgba(111, 72, 255, 0.08);
        --primary-border: rgba(111, 72, 255, 0.2);
        --primary-soft-3: rgba(111, 72, 255, 0.12);
        --card-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.05);
      }
      :root[data-theme="dark"] {
        color-scheme: dark;
        --primary: #a595ff;
        --bg-page: #15191e;
        --bg-card: #1d232a;
        --text: #e6eaf0;
        --border: #2f3a46;
        --muted: #b3bcc9;
        --muted-2: #a6adbb;
        --muted-3: #9aa3b2;
        --surface: #232b34;
        --surface-2: #2a323c;
        --primary-soft: rgba(165, 149, 255, 0.14);
        --primary-border: rgba(165, 149, 255, 0.28);
        --primary-soft-3: rgba(165, 149, 255, 0.2);
        --card-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.35);
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: 'Vazirmatn', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: var(--bg-page);
        color: var(--text);
        line-height: 1.8;
        text-align: start;
      }
      a { color: var(--primary); }
      .container { max-width: 900px; margin: 0 auto; padding: 24px 16px 32px; }
      .topbar {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        background: var(--bg-card); border: 1px solid var(--border); border-radius: 18px;
        padding: 12px 18px; margin-bottom: 24px; flex-wrap: wrap;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
      }
      .back-link {
        display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
        background: var(--primary-soft); border: 1px solid var(--primary-border);
        border-radius: 12px; color: var(--primary); text-decoration: none;
        font-size: 13px; font-weight: 700; transition: all 0.2s;
      }
      .back-link:hover { background: var(--primary-fill); color: #fff; }
      .url-label { font-size: 12px; color: var(--muted-3); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
      .policy-card {
        background: var(--bg-card); border: 1px solid var(--border); border-radius: 28px;
        overflow: hidden; box-shadow: var(--card-shadow);
      }
      .policy-header {
        background: var(--primary-soft); border-bottom: 1px solid var(--border);
        padding: 30px 24px;
      }
      @media (min-width: 640px) { .policy-header { padding: 36px 40px; } }
      .badge {
        display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px;
        font-weight: 700; background: var(--primary-fill); color: #fff; margin-bottom: 12px;
      }
      h1 { font-size: 28px; font-weight: 800; line-height: 1.5; }
      @media (min-width: 640px) { h1 { font-size: 34px; } }
      .updated { margin-top: 8px; font-size: 13px; color: var(--muted-2); }
      .updated strong { color: var(--text); font-weight: 600; }
      .product-name { margin-top: 4px; font-size: 13px; color: var(--muted-2); }
      .policy-content { padding: 28px 24px; display: flex; flex-direction: column; gap: 28px; }
      @media (min-width: 640px) { .policy-content { padding: 34px 40px; } }
      .intro-box {
        padding: 16px 20px; border-radius: 18px; background: var(--surface);
        border: 1px solid var(--border); font-size: 15px;
      }
      .policy-section { display: flex; flex-direction: column; gap: 8px; }
      .section-title { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 800; line-height: 1.6; }
      .section-number {
        display: inline-flex; align-items: center; justify-content: center;
        width: 30px; height: 30px; border-radius: 10px; flex-shrink: 0;
        background: var(--primary-soft-3); color: var(--primary);
        font-size: 14px; font-weight: 800;
      }
      .section-body { padding-inline-start: 40px; font-size: 15px; color: var(--muted); }
      .section-body p { margin-bottom: 10px; }
      .section-body p:last-child { margin-bottom: 0; }
      .section-body ul { margin: 10px 0 0; padding-inline-start: 22px; display: flex; flex-direction: column; gap: 8px; }
      .section-body a { color: var(--primary); text-decoration: none; font-weight: 600; }
      .section-body a:hover { text-decoration: underline; }
      .policy-footer {
        display: flex; flex-direction: column; gap: 12px; align-items: center;
        justify-content: space-between; padding: 18px 24px; border-top: 1px solid var(--border);
        background: var(--surface); font-size: 12px; color: var(--muted-3);
      }
      @media (min-width: 640px) { .policy-footer { flex-direction: row; padding: 18px 40px; } }
      .footer-links { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center; }
      .footer-links a { color: var(--primary); text-decoration: none; font-weight: 600; }
      .footer-links a:hover { text-decoration: underline; }
      .theme-toggle {
        display: inline-flex; align-items: center; justify-content: center;
        width: 32px; height: 32px; padding: 0; cursor: pointer;
        border-radius: 9999px; border: 1px solid var(--border);
        background: var(--bg-card); color: var(--muted-2);
        transition: background-color 0.2s, color 0.2s;
      }
      .theme-toggle:hover { background: var(--surface-2); color: var(--text); }
      .theme-toggle svg { width: 14px; height: 14px; }
      .theme-toggle .icon-sun { display: none; }
      :root[data-theme="dark"] .theme-toggle .icon-sun { display: block; }
      :root[data-theme="dark"] .theme-toggle .icon-moon { display: none; }
      .lang-switcher {
        display: inline-flex; align-items: center; gap: 2px; padding: 2px;
        border-radius: 9999px; border: 1px solid var(--border); background: var(--bg-card);
      }
      .lang-option {
        display: inline-flex; align-items: center; border-radius: 9999px;
        padding: 4px 12px; font-size: 12px; font-weight: 600; line-height: 1.5;
        color: var(--muted-2); text-decoration: none;
      }
      .lang-option:hover { background: var(--surface-2); color: var(--text); }
      .lang-option.is-active { background: var(--primary-fill); color: #fff; }
    </style>
  </head>
  <body>
    <div class="container">
      <nav class="topbar">
        <a href="${backHref}" class="back-link">&larr; ${labels.privacyBackToProduct}</a>
        <span class="url-label">mhkarami97.ir${prefix}/privacy/${slug}</span>
      </nav>

      <article class="policy-card">
        <header class="policy-header">
          <span class="badge">${labels.privacyBadge}</span>
          <h1>${escapedTitle}</h1>
          <p class="updated">${labels.privacyLastUpdated} <strong>${escapeHtml(record.updated[language])}</strong></p>
          <p class="product-name">${escapeHtml(productName)}</p>
        </header>

        <div class="policy-content">
          <div class="intro-box"><p>${formatPrivacyInline(content.intro)}</p></div>
          ${sectionsHtml}
        </div>

        <footer class="policy-footer">
          <span>${labels.privacyFooterRights}</span>
          <div class="footer-links">
            <button type="button" id="theme-toggle" class="theme-toggle" aria-label="${labels.darkMode}" title="${labels.darkMode}" aria-pressed="false">
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
            </button>
            <div class="lang-switcher" role="group" aria-label="${labels.language}">
              ${
                isEnglish
                  ? `<a href="${switchHref}" class="lang-option" hreflang="fa" lang="fa" data-lang="fa">فارسی</a>
              <span class="lang-option is-active" lang="en" aria-current="true">English</span>`
                  : `<span class="lang-option is-active" lang="fa" aria-current="true">فارسی</span>
              <a href="${switchHref}" class="lang-option" hreflang="en" lang="en" data-lang="en">English</a>`
              }
            </div>
            <a href="${backHref}">${escapeHtml(productName)} &rarr;</a>
          </div>
        </footer>
      </article>
    </div>
    <script>
      (function () {
        var root = document.documentElement;
        var themeToggle = document.getElementById('theme-toggle');

        function getTheme() {
          return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        }

        function applyTheme(theme) {
          root.setAttribute('data-theme', theme);
          if (!themeToggle) return;
          var isDark = theme === 'dark';
          var label = isDark
            ? ${JSON.stringify(labels.lightMode)}
            : ${JSON.stringify(labels.darkMode)};
          themeToggle.setAttribute('aria-label', label);
          themeToggle.setAttribute('title', label);
          themeToggle.setAttribute('aria-pressed', String(isDark));
        }

        applyTheme(getTheme());

        if (themeToggle) {
          themeToggle.addEventListener('click', function () {
            var nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
            try {
              localStorage.setItem('gitprofile-theme', nextTheme);
            } catch (error) {
              // Ignore storage errors.
            }
            applyTheme(nextTheme);
          });
        }

        var languageLinks = document.querySelectorAll('.lang-option[data-lang]');
        for (var i = 0; i < languageLinks.length; i += 1) {
          languageLinks[i].addEventListener('click', function () {
            try {
              localStorage.setItem(
                'mhkarami97-language',
                this.getAttribute('data-lang'),
              );
            } catch (error) {
              // Ignore storage errors.
            }
          });
        }
      })();
    </script>
  </body>
</html>`;
}

function renderProductPage(product, language) {
  const labels = LABELS[language];
  const isEnglish = language === 'en';
  const prefix = isEnglish ? '/en' : '';
  const canonicalUrl = toSiteUrl(`${prefix}/p/${product.id}`);
  const faUrl = toSiteUrl(`/p/${product.id}`);
  const enUrl = toSiteUrl(`/en/p/${product.id}`);
  const ogImage = `${SITE_URL}/og/${product.id}.png`;

  const metaDesc = escapeHtml(product.shortDescription || product.title);
  const escapedTitle = escapeHtml(`${product.title} | ${labels.authorName}`);
  const escapedName = escapeHtml(product.name);
  const escapedCategory = escapeHtml(product.category);
  const switchHref = isEnglish ? `/p/${product.id}/` : `/en/p/${product.id}/`;
  const reportHref = `${prefix}/contact/?category=bug&app=${encodeURIComponent(product.name)}&title=${encodeURIComponent(labels.reportIssueQuery(product.name))}`;
  const privacyHref = `${prefix}/privacy/${product.id}/`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': product.type === 'app' ? 'SoftwareApplication' : 'WebApplication',
    name: product.name,
    headline: product.title,
    description: product.shortDescription || product.fullDescription,
    image: ogImage,
    url: canonicalUrl,
    inLanguage: language,
    isAccessibleForFree: true,
    applicationCategory: product.category,
    operatingSystem:
      product.type === 'app'
        ? 'Android, iOS, Web'
        : product.type === 'extension'
          ? 'Browser (Edge, Chrome)'
          : 'Cross-platform',
    author: {
      '@type': 'Person',
      '@id': 'https://mhkarami97.ir/#person',
      name: 'Mohammad Hossein Karami',
      url: 'https://mhkarami97.ir',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IRR',
    },
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: labels.home,
        item: `https://mhkarami97.ir${prefix || '/'}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.category,
        item: `https://mhkarami97.ir${prefix || '/'}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: canonicalUrl,
      },
    ],
  };

  return `<!doctype html>
<html lang="${labels.htmlLang}" dir="${labels.dir}" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script>
      (function () {
        try {
          var storedTheme = localStorage.getItem('gitprofile-theme');
          document.documentElement.setAttribute(
            'data-theme',
            storedTheme === 'dark' ? 'dark' : 'light',
          );
        } catch (error) {
          document.documentElement.setAttribute('data-theme', 'light');
        }
      })();
    </script>
    <title>${escapedTitle}</title>

    <meta name="title" content="${escapedTitle}" />
    <meta name="description" content="${metaDesc}" />
    <meta name="keywords" content="${escapeHtml(product.tags?.join(', ') || product.name)}" />
    <meta name="author" content="${labels.metaAuthor}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="fa" href="${faUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${faUrl}" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${escapedTitle}" />
    <meta property="og:description" content="${metaDesc}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapedTitle}" />
    <meta property="og:site_name" content="${labels.siteName}" />
    <meta property="og:locale" content="${labels.locale}" />
    <meta property="og:locale:alternate" content="${labels.alternateLocale}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${canonicalUrl}" />
    <meta name="twitter:title" content="${escapedTitle}" />
    <meta name="twitter:description" content="${metaDesc}" />
    <meta name="twitter:image" content="${ogImage}" />
    <meta name="twitter:image:alt" content="${escapedTitle}" />

    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" href="/logo.png" />
    <link rel="stylesheet" href="/fonts/Vazirmatn-font-face.css" />

    <!-- Schema.org JSON-LD -->
    <script type="application/ld+json">
      ${JSON.stringify(jsonLd)}
    </script>
    <script type="application/ld+json">
      ${JSON.stringify(breadcrumbLd)}
    </script>

    <style>
      :root {
        --primary: #6f48ff;
        --primary-fill: #6f48ff;
        --secondary: #8d3bff;
        --bg-page: #f2f3f8;
        --bg-card: #ffffff;
        --text: #2a2730;
        --border: #e2e4ed;
        --muted: #555;
        --muted-2: #666;
        --muted-3: #777;
        --surface: #f8f9fc;
        --surface-2: #f0f1f5;
        --chip-border: #ddd;
        --nav-bg: rgba(255, 255, 255, 0.9);
        --primary-soft: rgba(111, 72, 255, 0.08);
        --primary-border: rgba(111, 72, 255, 0.2);
        --primary-soft-2: rgba(111, 72, 255, 0.1);
        --primary-soft-3: rgba(111, 72, 255, 0.12);
        --preview-bg: #f8f9fd;
        --preview-glow: rgba(111, 72, 255, 0.05);
        --preview-shadow: rgba(0, 0, 0, 0.02);
        --btn-secondary-bg: #2a2730;
        --btn-neutral-bg: #1a1a24;
        --card-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.05);
      }
      :root[data-theme="dark"] {
        color-scheme: dark;
        --primary: #a595ff;
        --secondary: #c2a3ff;
        --bg-page: #15191e;
        --bg-card: #1d232a;
        --text: #e6eaf0;
        --border: #2f3a46;
        --muted: #b3bcc9;
        --muted-2: #a6adbb;
        --muted-3: #9aa3b2;
        --surface: #232b34;
        --surface-2: #2a323c;
        --chip-border: #3a4654;
        --nav-bg: rgba(29, 35, 42, 0.9);
        --primary-soft: rgba(165, 149, 255, 0.14);
        --primary-border: rgba(165, 149, 255, 0.28);
        --primary-soft-2: rgba(165, 149, 255, 0.16);
        --primary-soft-3: rgba(165, 149, 255, 0.2);
        --preview-bg: #1a2027;
        --preview-glow: rgba(165, 149, 255, 0.12);
        --preview-shadow: rgba(0, 0, 0, 0.25);
        --btn-secondary-bg: #374151;
        --btn-neutral-bg: #11161c;
        --card-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.35);
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: 'Vazirmatn', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: var(--bg-page);
        color: var(--text);
        line-height: 1.6;
        direction: ${labels.dir};
        text-align: ${isEnglish ? 'left' : 'right'};
      }
      .container { max-width: 980px; margin: 0 auto; padding: 24px 16px 8px; }
      @media (min-width: 1024px) {
        .container { padding-bottom: 20px; }
      }
      .nav-top {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        background: var(--nav-bg); backdrop-filter: blur(8px);
        border: 1px solid var(--border); border-radius: 18px; padding: 12px 18px;
        margin-bottom: 24px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);
        flex-wrap: wrap;
      }
      .btn-back {
        display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
        background: var(--primary-soft); border: 1px solid var(--primary-border); border-radius: 12px;
        color: var(--primary); text-decoration: none; font-size: 13px; font-weight: 700;
        transition: all 0.2s;
      }
      .btn-back:hover { background: var(--primary-fill); color: #fff; }
      .breadcrumb { font-size: 13px; color: var(--muted-2); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .breadcrumb-badge {
        background: var(--primary-soft-2); color: var(--primary); padding: 2px 8px;
        border-radius: 9999px; font-weight: 600; font-size: 12px;
      }
      .hero-card {
        background: var(--bg-card); border: 1px solid var(--border); border-radius: 28px;
        padding: 36px 28px; box-shadow: var(--card-shadow);
        display: flex; flex-direction: column; gap: 28px; margin-bottom: 24px;
      }
      @media (min-width: 640px) {
        .hero-card { flex-direction: row; align-items: flex-start; }
      }
      .product-icon {
        width: 124px; height: 124px; border-radius: 28px; object-fit: cover;
        box-shadow: 0 10px 20px rgba(0,0,0,0.08); border: 3px solid var(--primary-border);
        flex-shrink: 0; margin: 0 auto;
      }
      .hero-content { flex-grow: 1; }
      .badges-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; align-items: center; }
      .badge {
        display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px;
        font-weight: 600; color: var(--primary); border: 1px solid var(--primary);
      }
      .badge-free { background: var(--surface-2); color: var(--muted); border: 1px solid var(--chip-border); }
      h1 { font-size: 26px; font-weight: 800; margin-bottom: 10px; color: var(--text); line-height: 1.4; }
      .short-desc { font-size: 16px; color: var(--muted); margin-bottom: 22px; line-height: 1.7; }
      .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
      .btn-action {
        display: inline-flex; flex-direction: column; text-align: ${isEnglish ? 'left' : 'right'};
        padding: 10px 20px; border-radius: 16px; text-decoration: none;
        transition: all 0.2s; box-shadow: 0 4px 14px rgba(0,0,0,0.08);
      }
      .btn-action:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.12); }
      .btn-sub { font-size: 11px; opacity: 0.85; font-weight: normal; margin-bottom: 2px; }
      .btn-main { font-size: 14px; font-weight: 700; }
      .btn-primary-action { background: var(--primary-fill); color: #fff; }
      .btn-secondary-action { background: var(--btn-secondary-bg); color: #fff; }
      .btn-neutral-action { background: var(--btn-neutral-bg); color: #fff; }
      .btn-action.is-disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }
      .btn-action.is-disabled:hover { transform: none; box-shadow: none; }
      .btn-info-action { background: #0284c7; color: #fff; }
      .section-card {
        background: var(--bg-card); border: 1px solid var(--border); border-radius: 28px;
        padding: 28px; box-shadow: var(--card-shadow); margin-bottom: 24px;
      }
      .section-card:last-of-type { margin-bottom: 0; }
      .section-header {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 20px;
        flex-wrap: wrap;
      }
      .section-title { font-size: 20px; font-weight: 800; color: var(--text); }
      .badge-count {
        background: var(--surface-2); color: var(--muted); padding: 4px 10px; border-radius: 9999px;
        font-size: 12px; font-weight: 600;
      }
      .header-badges { font-size: 12px; color: var(--muted-3); display: flex; align-items: center; gap: 6px; }
      .features-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
      @media (min-width: 640px) { .features-grid { grid-template-columns: 1fr 1fr; } }
      .feature-item {
        display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px;
        background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
        font-size: 14px; font-weight: 500; line-height: 1.6;
      }
      .feature-item .check {
        color: var(--primary); font-weight: bold; background: var(--primary-soft-3);
        width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
        border-radius: 50%; flex-shrink: 0; margin-top: 2px;
      }
      .window-controls { display: flex; align-items: center; gap: 6px; }
      .dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
      .dot-red { background: #ff5f56; }
      .dot-yellow { background: #ffbd2e; }
      .dot-green { background: #27c93f; }
      .preview-box {
        background: radial-gradient(circle at center, var(--preview-glow) 0%, var(--preview-shadow) 100%), var(--preview-bg);
        border: 1px solid var(--border); border-radius: 20px;
        padding: 24px; display: flex; justify-content: center; align-items: center;
        min-height: 360px; margin-bottom: 18px; overflow: hidden;
      }
      .main-preview-img {
        max-height: 480px; max-width: 100%; border-radius: 16px;
        box-shadow: 0 16px 36px -10px rgba(0,0,0,0.15); object-fit: contain;
        transition: transform 0.4s ease;
      }
      .main-preview-img:hover { transform: scale(1.02); }
      .screenshots-scroll {
        display: flex; gap: 14px; overflow-x: auto; padding: 10px 0;
        justify-content: center; align-items: center; flex-wrap: wrap;
      }
      .screenshot-img {
        max-height: 140px; width: auto; border-radius: 14px; border: 2px solid var(--border);
        box-shadow: 0 4px 10px rgba(0,0,0,0.05); object-fit: cover;
        transition: transform 0.2s, border-color 0.2s;
      }
      .screenshot-img:hover { transform: scale(1.05); border-color: var(--primary); }
      .description-body { font-size: 15px; color: var(--muted); line-height: 1.9; }
      .description-body p { margin-bottom: 16px; text-align: justify; }
      .desc-list {
        background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
        padding: 16px 20px; list-style: none; margin: 16px 0;
      }
      .desc-list li { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; font-size: 14px; }
      .desc-list li:last-child { margin-bottom: 0; }
      .bullet { color: var(--primary); font-size: 11px; margin-top: 4px; flex-shrink: 0; }
      .desc-footer {
        margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border);
        display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
        font-size: 13px; color: var(--muted-2);
      }
      .desc-footer a { color: var(--primary); text-decoration: none; font-weight: 700; }
      .site-footer {
        margin-top: 20px; padding: 12px 4px 0;
        border-top: 1px solid var(--border);
        font-size: 11px; line-height: 1.5; color: var(--muted-3);
      }
      .footer-report-row { margin-bottom: 10px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
      .footer-report {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 14px; border-radius: 12px;
        background: var(--bg-card); border: 1px solid var(--border);
        color: var(--muted-2); font-size: 12px; font-weight: 600;
        text-decoration: none; box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        transition: border-color 0.2s, color 0.2s;
      }
      .footer-report:hover { border-color: var(--primary); color: var(--primary); }
      .footer-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: nowrap; }
      .footer-credit {
        margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .footer-credit a { color: var(--primary); text-decoration: none; font-weight: 700; }
      .footer-credit a:hover { text-decoration: underline; }
      .footer-controls { display: flex; align-items: center; gap: 8px; margin-inline-start: auto; flex-shrink: 0; }
      .theme-toggle {
        display: inline-flex; align-items: center; justify-content: center;
        width: 32px; height: 32px; padding: 0; cursor: pointer;
        border-radius: 9999px; border: 1px solid var(--border);
        background: var(--bg-card); color: var(--muted-2);
        box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        transition: background-color 0.2s, color 0.2s, border-color 0.2s;
      }
      .theme-toggle:hover { background: var(--surface-2); color: var(--text); }
      .theme-toggle:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
      .theme-toggle svg { width: 14px; height: 14px; }
      .theme-toggle .icon-sun { display: none; }
      :root[data-theme="dark"] .theme-toggle .icon-sun { display: block; }
      :root[data-theme="dark"] .theme-toggle .icon-moon { display: none; }
      .lang-switcher {
        display: inline-flex; align-items: center; gap: 2px; padding: 2px;
        border-radius: 9999px; border: 1px solid var(--border);
        background: var(--bg-card); box-shadow: 0 1px 2px rgba(0,0,0,0.05);
      }
      .lang-globe {
        display: inline-flex; align-items: center; padding-inline-start: 8px; padding-inline-end: 4px;
        color: var(--muted-3);
      }
      .lang-globe svg { width: 14px; height: 14px; }
      .lang-option {
        display: inline-flex; align-items: center; border-radius: 9999px;
        padding: 4px 12px; font-size: 12px; font-weight: 600; line-height: 1.5;
        color: var(--muted-2); text-decoration: none;
        transition: background-color 0.2s, color 0.2s;
      }
      .site-footer a.lang-option:hover { background: var(--surface-2); color: var(--text); text-decoration: none; }
      .lang-option.is-active {
        background: var(--primary-fill); color: #fff; cursor: default;
        box-shadow: 0 1px 2px rgba(0,0,0,0.08);
      }
      @media (max-width: 639px) {
        .lang-globe { display: none; }
        .lang-option { padding: 3px 8px; font-size: 11px; }
        .site-footer { margin-top: 10px; padding-top: 8px; }
        .footer-report-row { margin-bottom: 6px; }
        .footer-report { padding: 5px 12px; font-size: 11px; }
        .footer-row { gap: 6px; font-size: 10px; }
        .footer-controls { gap: 6px; }
        .theme-toggle { width: 28px; height: 28px; }
      }
    </style>
  </head>
  <body>
    <div id="root">
      <div class="container">
        <nav class="nav-top">
          <a href="${isEnglish ? '/en' : '/'}" class="btn-back">&rarr; ${labels.back}</a>
          <div class="breadcrumb">
            <span>${labels.home}</span>
            <span>/</span>
            <span class="breadcrumb-badge">${escapedCategory}</span>
            <span>/</span>
            <strong>${escapedName}</strong>
          </div>
        </nav>

        <article class="hero-card">
          <img src="${product.icon}" alt="${escapedName}" class="product-icon" />
          <div class="hero-content">
            <div class="badges-row">
              <span class="badge">${escapedCategory}</span>
              ${product.type === 'app' ? `<span class="badge">${labels.appBadge}</span>` : ''}
            </div>
            <h1>${escapedTitle}</h1>
            <p class="short-desc">${metaDesc}</p>
            <div class="actions">
              ${buildActionButtons(product, language)}
            </div>
          </div>
        </article>

        ${buildScreenshots(product, language)}
        ${buildFeatures(product, language)}
        ${buildDescription(product, language)}

        <footer class="site-footer">
          <div class="footer-report-row">
            <a href="${reportHref}" class="footer-report">${labels.reportIssue}</a>
            ${
              product.type === 'extension'
                ? `<a href="${privacyHref}" class="footer-report">${labels.privacyPolicy}</a>`
                : ''
            }
          </div>
          <div class="footer-row">
            <p class="footer-credit">${labels.designedBy} <a href="https://mhkarami97.ir">${labels.authorName}</a></p>
            <div class="footer-controls">
            <button type="button" id="theme-toggle" class="theme-toggle" aria-label="${labels.darkMode}" title="${labels.darkMode}" aria-pressed="false">
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
            </button>
            <div class="lang-switcher" role="group" aria-label="${labels.language}">
              <span class="lang-globe" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              </span>
              ${
                isEnglish
                  ? `<a href="${switchHref}" class="lang-option" hreflang="fa" lang="fa" data-lang="fa">فارسی</a>
              <span class="lang-option is-active" lang="en" aria-current="true">English</span>`
                  : `<span class="lang-option is-active" lang="fa" aria-current="true">فارسی</span>
              <a href="${switchHref}" class="lang-option" hreflang="en" lang="en" data-lang="en">English</a>`
              }
            </div>
          </div>
          </div>
        </footer>
      </div>
    </div>
    <script>
      (function () {
        var language = '${language}';
        try {
          localStorage.setItem('mhkarami97-language', language);
        } catch (error) {
          // Ignore storage errors.
        }

        var root = document.documentElement;
        var themeToggle = document.getElementById('theme-toggle');

        function getTheme() {
          return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        }

        function applyTheme(theme) {
          root.setAttribute('data-theme', theme);
          if (!themeToggle) return;
          var isDark = theme === 'dark';
          var label = isDark
            ? ${JSON.stringify(labels.lightMode)}
            : ${JSON.stringify(labels.darkMode)};
          themeToggle.setAttribute('aria-label', label);
          themeToggle.setAttribute('title', label);
          themeToggle.setAttribute('aria-pressed', String(isDark));
        }

        applyTheme(getTheme());

        if (themeToggle) {
          themeToggle.addEventListener('click', function () {
            var nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
            try {
              localStorage.setItem('gitprofile-theme', nextTheme);
            } catch (error) {
              // Ignore storage errors.
            }
            applyTheme(nextTheme);
          });
        }

        var languageLinks = document.querySelectorAll(
          '.lang-option[data-lang]',
        );
        for (var i = 0; i < languageLinks.length; i += 1) {
          languageLinks[i].addEventListener('click', function () {
            try {
              localStorage.setItem(
                'mhkarami97-language',
                this.getAttribute('data-lang'),
              );
            } catch (error) {
              // Ignore storage errors.
            }
          });
        }
      })();
    </script>
    <script src="/script.js" defer></script>
  </body>
</html>`;
}

for (const product of products) {
  generateOgImage(product);

  const faHtml = renderProductPage(product, 'fa');
  const faItemDir = path.join(pDir, product.id);
  fs.mkdirSync(faItemDir, { recursive: true });
  fs.writeFileSync(path.join(faItemDir, 'index.html'), faHtml, 'utf-8');

  const localized = localizeProduct(product, 'en');
  const enHtml = renderProductPage(localized, 'en');
  const enItemDir = path.join(enPDir, product.id);
  fs.mkdirSync(enItemDir, { recursive: true });
  fs.writeFileSync(path.join(enItemDir, 'index.html'), enHtml, 'utf-8');
}

const privacyDir = path.join(publicDir, 'privacy');
const enPrivacyDir = path.join(publicDir, 'en', 'privacy');
for (const slug of Object.keys(extensionPrivacy)) {
  const faPolicyDir = path.join(privacyDir, slug);
  fs.mkdirSync(faPolicyDir, { recursive: true });
  fs.writeFileSync(
    path.join(faPolicyDir, 'index.html'),
    renderExtensionPrivacyPage(slug, 'fa'),
    'utf-8',
  );

  const enPolicyDir = path.join(enPrivacyDir, slug);
  fs.mkdirSync(enPolicyDir, { recursive: true });
  fs.writeFileSync(
    path.join(enPolicyDir, 'index.html'),
    renderExtensionPrivacyPage(slug, 'en'),
    'utf-8',
  );
}

const sitemapEntries = [];

function addSitemapEntry({ loc, changefreq, priority, alternates }) {
  const alternateTags = (alternates || [])
    .map(
      ([hreflang, href]) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`,
    )
    .join('\n');

  sitemapEntries.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${lastModDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${alternateTags}
  </url>`);
}

const pageAlternates = (faPath) => {
  const faUrl = toSiteUrl(faPath);
  return [
    ['fa', faUrl],
    ['en', toSiteUrl(faPath === '/' ? '/en' : `/en${faPath}`)],
    ['x-default', faUrl],
  ];
};

function addBilingualPage({ path: pagePath, changefreq, priority }) {
  const alternates = pageAlternates(pagePath);
  addSitemapEntry({
    loc: toSiteUrl(pagePath),
    changefreq,
    priority,
    alternates,
  });
  addSitemapEntry({
    loc: toSiteUrl(pagePath === '/' ? '/en' : `/en${pagePath}`),
    changefreq,
    priority,
    alternates,
  });
}

addBilingualPage({ path: '/', changefreq: 'daily', priority: '1.0' });
addBilingualPage({ path: '/privacy', changefreq: 'monthly', priority: '0.3' });
for (const slug of Object.keys(extensionPrivacy)) {
  addBilingualPage({
    path: `/privacy/${slug}`,
    changefreq: 'monthly',
    priority: '0.3',
  });
}
addBilingualPage({ path: '/apps', changefreq: 'monthly', priority: '0.8' });
addBilingualPage({
  path: '/websites',
  changefreq: 'monthly',
  priority: '0.8',
});
addBilingualPage({
  path: '/extensions',
  changefreq: 'monthly',
  priority: '0.8',
});
addBilingualPage({
  path: '/software',
  changefreq: 'monthly',
  priority: '0.7',
});
addBilingualPage({
  path: '/jetbrains',
  changefreq: 'monthly',
  priority: '0.7',
});
addBilingualPage({ path: '/nuget', changefreq: 'monthly', priority: '0.7' });
addBilingualPage({ path: '/contact', changefreq: 'monthly', priority: '0.7' });
addBilingualPage({ path: '/resume', changefreq: 'monthly', priority: '0.8' });
addSitemapEntry({
  loc: toSiteUrl('/share'),
  changefreq: 'monthly',
  priority: '0.5',
});

for (const product of products) {
  const faUrl = toSiteUrl(`/p/${product.id}`);
  const enUrl = toSiteUrl(`/en/p/${product.id}`);
  const alternates = [
    ['fa', faUrl],
    ['en', enUrl],
    ['x-default', faUrl],
  ];
  addSitemapEntry({
    loc: faUrl,
    changefreq: 'weekly',
    priority: '0.8',
    alternates,
  });
  addSitemapEntry({
    loc: enUrl,
    changefreq: 'weekly',
    priority: '0.8',
    alternates,
  });
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');

const subdomainSitemaps = [
  'https://mhkarami97.ir/sitemap.xml',
  'https://ai.mhkarami97.ir/sitemap.xml',
  'https://ai-tools.mhkarami97.ir/sitemap.xml',
  'https://algorithm.mhkarami97.ir/sitemap.xml',
  'https://blog.mhkarami97.ir/sitemap.xml',
  'https://book.mhkarami97.ir/sitemap.xml',
  'https://buy.mhkarami97.ir/sitemap.xml',
  'https://calender.mhkarami97.ir/sitemap.xml',
  'https://checklist.mhkarami97.ir/sitemap.xml',
  'https://chista.mhkarami97.ir/sitemap.xml',
  'https://date.mhkarami97.ir/sitemap.xml',
  'https://dictionary.mhkarami97.ir/sitemap.xml',
  'https://economy.mhkarami97.ir/sitemap.xml',
  'https://english.mhkarami97.ir/sitemap.xml',
  'https://event.mhkarami97.ir/sitemap.xml',
  'https://experience.mhkarami97.ir/sitemap.xml',
  'https://f1.mhkarami97.ir/sitemap.xml',
  'https://film.mhkarami97.ir/sitemap.xml',
  'https://finance.mhkarami97.ir/sitemap.xml',
  'https://game.mhkarami97.ir/sitemap.xml',
  'https://ghazal.mhkarami97.ir/sitemap.xml',
  'https://habit.mhkarami97.ir/sitemap.xml',
  'https://health.mhkarami97.ir/sitemap.xml',
  'https://learn.mhkarami97.ir/sitemap.xml',
  'https://link.mhkarami97.ir/sitemap.xml',
  'https://list.mhkarami97.ir/sitemap.xml',
  'https://magic.mhkarami97.ir/sitemap.xml',
  'https://memory.mhkarami97.ir/sitemap.xml',
  'https://motogp.mhkarami97.ir/sitemap.xml',
  'https://movie-db.mhkarami97.ir/sitemap.xml',
  'https://music.mhkarami97.ir/sitemap.xml',
  'https://nerkh.mhkarami97.ir/sitemap.xml',
  'https://period.mhkarami97.ir/sitemap.xml',
  'https://poem.mhkarami97.ir/sitemap.xml',
  'https://politic.mhkarami97.ir/sitemap.xml',
  'https://prompt.mhkarami97.ir/sitemap.xml',
  'https://safar.mhkarami97.ir/sitemap.xml',
  'https://school.mhkarami97.ir/sitemap.xml',
  'https://science.mhkarami97.ir/sitemap.xml',
  'https://sentence.mhkarami97.ir/sitemap.xml',
  'https://service.mhkarami97.ir/sitemap.xml',
  'https://shekaste.mhkarami97.ir/sitemap.xml',
  'https://sport.mhkarami97.ir/sitemap.xml',
  'https://tarfand.mhkarami97.ir/sitemap.xml',
  'https://task.mhkarami97.ir/sitemap.xml',
  'https://tour.mhkarami97.ir/sitemap.xml',
  'https://travel.mhkarami97.ir/sitemap.xml',
  'https://trick.mhkarami97.ir/sitemap.xml',
  'https://trip.mhkarami97.ir/sitemap.xml',
  'https://video.mhkarami97.ir/sitemap.xml',
  'https://weather.mhkarami97.ir/sitemap.xml',
];

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${subdomainSitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
  </sitemap>`,
  )
  .join('\n')}
</sitemapindex>
`;
fs.writeFileSync(
  path.join(publicDir, 'sitemap-subdomains.xml'),
  sitemapIndexXml,
  'utf-8',
);

const robotsTxt = `User-agent: *
Allow: /

Sitemap: https://mhkarami97.ir/sitemap.xml
Sitemap: https://mhkarami97.ir/sitemap-subdomains.xml
`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');

console.log(
  '[generate-static] Successfully generated bilingual static pages, sitemap.xml, sitemap-subdomains.xml, and robots.txt',
);
