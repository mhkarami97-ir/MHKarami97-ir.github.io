import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import CONFIG from './gitprofile.config';
import { createHtmlPlugin } from 'vite-plugin-html';

/**
 * Generates dist/contact/index.html from the built dist/index.html so that
 * /contact (advertised in sitemap.xml) responds with HTTP 200, route-specific
 * metadata, and full React hydration instead of falling back to 404.html.
 */
function contactStaticPagePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'contact-static-page',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;
      let html = fs.readFileSync(indexHtmlPath, 'utf-8');
      const contactTitle = 'تماس با من و گزارش مشکل | محمد حسین کرمی';
      const contactDesc =
        'فرم تماس، گزارش باگ، پیشنهاد ویژگی جدید و درخواست همکاری با محمد حسین کرمی.';
      const contactUrl = 'https://mhkarami97.ir/contact';
      const contactSchema = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        url: contactUrl,
        name: contactTitle,
        description: contactDesc,
        inLanguage: 'fa',
        mainEntity: { '@id': 'https://mhkarami97.ir/#person' },
      });

      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${contactTitle}</title>`)
        .replace(
          /<meta name="title" content="[^"]*"\s*\/?>/,
          `<meta name="title" content="${contactTitle}" />`,
        )
        .replace(
          /<meta name="description" content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${contactDesc}" />`,
        )
        .replace(
          /<link rel="canonical" href="[^"]*"\s*\/?>/,
          `<link rel="canonical" href="${contactUrl}" />`,
        )
        .replace(
          /<meta property="og:url" content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${contactUrl}" />`,
        )
        .replace(
          /<meta property="og:title" content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${contactTitle}" />`,
        )
        .replace(
          /<meta property="og:description" content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${contactDesc}" />`,
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
          `<meta name="twitter:title" content="${contactTitle}" />`,
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
          `<meta name="twitter:description" content="${contactDesc}" />`,
        )
        .replace(
          /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
          `<script type="application/ld+json">${contactSchema}</script>`,
        )
        .replace(
          /<div id="root">[\s\S]*?<\/div>/,
          `<div id="root"><main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:Vazirmatn,sans-serif"><h1>${contactTitle}</h1><p>${contactDesc}</p><p><a href="/">بازگشت به صفحه اصلی</a></p></main></div>`,
        );

      const contactDir = path.join(outDir, 'contact');
      fs.mkdirSync(contactDir, { recursive: true });
      fs.writeFileSync(path.join(contactDir, 'index.html'), html, 'utf-8');
    },
  };
}

function resumeStaticPagePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'resume-static-page',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;
      let html = fs.readFileSync(indexHtmlPath, 'utf-8');
      const resumeTitle = 'رزومه محمد حسین کرمی | Senior Software Engineer';
      const resumeDesc =
        'رزومه محمد حسین کرمی، برنامه‌نویس ارشد نرم‌افزار و توسعه‌دهنده فول‌استک .NET؛ سابقه رهبری تیم، معماری نرم‌افزار و ساخت محصولات وب.';
      const resumeUrl = 'https://mhkarami97.ir/resume';
      const resumeSchema = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: resumeUrl,
        name: resumeTitle,
        description: resumeDesc,
        inLanguage: 'fa',
        mainEntity: { '@id': 'https://mhkarami97.ir/#person' },
      });

      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${resumeTitle}</title>`)
        .replace(
          /<meta name="title" content="[^"]*"\s*\/?>/,
          `<meta name="title" content="${resumeTitle}" />`,
        )
        .replace(
          /<meta name="description" content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${resumeDesc}" />`,
        )
        .replace(
          /<link rel="canonical" href="[^"]*"\s*\/?>/,
          `<link rel="canonical" href="${resumeUrl}" />`,
        )
        .replace(
          /<meta property="og:url" content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${resumeUrl}" />`,
        )
        .replace(
          /<meta property="og:title" content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${resumeTitle}" />`,
        )
        .replace(
          /<meta property="og:description" content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${resumeDesc}" />`,
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
          `<meta name="twitter:title" content="${resumeTitle}" />`,
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
          `<meta name="twitter:description" content="${resumeDesc}" />`,
        )
        .replace(
          /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
          `<script type="application/ld+json">${resumeSchema}</script>`,
        )
        .replace(
          /<div id="root">[\s\S]*?<\/div>/,
          `<div id="root"><main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:Vazirmatn,sans-serif"><h1>${resumeTitle}</h1><p>${resumeDesc}</p><p><a href="/">بازگشت به صفحه اصلی</a></p></main></div>`,
        );

      const resumeDir = path.join(outDir, 'resume');
      fs.mkdirSync(resumeDir, { recursive: true });
      fs.writeFileSync(path.join(resumeDir, 'index.html'), html, 'utf-8');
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
    contactStaticPagePlugin(),
    resumeStaticPagePlugin(),
    ...(CONFIG.enablePWA
      ? [
          VitePWA({
            registerType: 'autoUpdate',
            workbox: {
              navigateFallback: undefined,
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
