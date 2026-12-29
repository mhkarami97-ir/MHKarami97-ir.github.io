import { Resvg } from '@resvg/resvg-js';
import fs from 'fs';
import path from 'path';
import { appsData } from './apps_data.js';

function getBase64Image(filePath) {
  const bitmap = fs.readFileSync(filePath);
  return `data:image/png;base64,${bitmap.toString('base64')}`;
}

function estimateTextWidth(text, fontSize) {
  let units = 0;
  for (const ch of String(text)) {
    if (/[\u200c\u200e\u200f]/.test(ch)) continue;
    if (/\s/.test(ch)) units += 0.3;
    else if (/[\u0600-\u06FF]/.test(ch)) units += 0.64;
    else if (ch.codePointAt(0) > 0x2000) units += 1.1;
    else units += 0.6;
  }
  return units * fontSize;
}

function getBadgeWidth(text, fontSize, minWidth, padding) {
  return Math.ceil(
    Math.max(minWidth, estimateTextWidth(text, fontSize) + padding),
  );
}

// 1. SQUARE BANNER (1080x1080)
function generateSquareSvg(app) {
  const iconBase64 = getBase64Image(app.iconPath);
  const {
    name,
    slogan,
    category,
    features,
    primaryColor,
    secondaryColor,
    accentColor,
  } = app;
  const categoryBadgeWidth = getBadgeWidth(category, 18, 280, 56);

  return `<svg width="1080" height="1080" viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#080c14" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#080c14" />
    </linearGradient>

    <radialGradient id="glowTop" cx="50%" cy="15%" r="45%">
      <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.38" />
      <stop offset="100%" stop-color="${primaryColor}" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="glowBottom" cx="50%" cy="85%" r="45%">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.22" />
      <stop offset="100%" stop-color="${accentColor}" stop-opacity="0" />
    </radialGradient>

    <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accentColor}" />
      <stop offset="100%" stop-color="${primaryColor}" />
    </linearGradient>

    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.07" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02" />
    </linearGradient>

    <filter id="iconGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="16" stdDeviation="28" flood-color="${primaryColor}" flood-opacity="0.5" />
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="0.7" />
    </filter>

    <clipPath id="iconClip">
      <rect x="0" y="0" width="180" height="180" rx="42" ry="42" />
    </clipPath>
  </defs>

  <rect width="1080" height="1080" fill="url(#bgGrad)" />
  <rect width="1080" height="1080" fill="url(#glowTop)" />
  <rect width="1080" height="1080" fill="url(#glowBottom)" />

  <g opacity="0.04" stroke="#ffffff" stroke-width="1.2">
    <line x1="180" y1="0" x2="180" y2="1080" />
    <line x1="360" y1="0" x2="360" y2="1080" />
    <line x1="540" y1="0" x2="540" y2="1080" />
    <line x1="720" y1="0" x2="720" y2="1080" />
    <line x1="900" y1="0" x2="900" y2="1080" />
    <line x1="0" y1="180" x2="1080" y2="180" />
    <line x1="0" y1="360" x2="1080" y2="360" />
    <line x1="0" y1="540" x2="1080" y2="540" />
    <line x1="0" y1="720" x2="1080" y2="720" />
    <line x1="0" y1="900" x2="1080" y2="900" />
  </g>

  <rect x="36" y="36" width="1008" height="1008" rx="36" fill="none" stroke="#ffffff" stroke-opacity="0.09" stroke-width="2" />

  <!-- Top Badge -->
  <g transform="translate(540, 85)">
    <rect x="-170" y="-22" width="340" height="44" rx="22" fill="#ffffff" fill-opacity="0.07" stroke="${accentColor}" stroke-opacity="0.3" stroke-width="1.5" />
    <text x="0" y="7" font-family="Tahoma, Segoe UI, sans-serif" font-size="18" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">📱 معرفی اپلیکیشن پیشنهادی</text>
  </g>

  <!-- App Icon -->
  <g transform="translate(450, 135)" filter="url(#iconGlow)">
    <rect x="-4" y="-4" width="188" height="188" rx="46" fill="none" stroke="${accentColor}" stroke-opacity="0.7" stroke-width="3" />
    <g clip-path="url(#iconClip)">
      <image href="${iconBase64}" width="180" height="180" preserveAspectRatio="xMidYMid slice" />
    </g>
  </g>

  <!-- App Title -->
  <text x="540" y="375" font-family="Tahoma, Segoe UI, sans-serif" font-size="54" font-weight="bold" fill="#ffffff" text-anchor="middle" direction="rtl">${name}</text>
  
  <!-- Category Badge -->
  <g transform="translate(540, 420)">
    <rect x="${-categoryBadgeWidth / 2}" y="-18" width="${categoryBadgeWidth}" height="36" rx="18" fill="${primaryColor}" fill-opacity="0.2" stroke="${primaryColor}" stroke-opacity="0.4" stroke-width="1" />
    <text x="0" y="7" font-family="Tahoma, Segoe UI, sans-serif" font-size="18" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">${category}</text>
  </g>

  <!-- Slogan -->
  <text x="540" y="485" font-family="Tahoma, Segoe UI, sans-serif" font-size="22" font-weight="normal" fill="#cbd5e1" text-anchor="middle" direction="rtl">${slogan}</text>

  <!-- 4 Feature Cards (Stacked Vertically, 800px width - zero overflow, perfect fit) -->
  <g transform="translate(140, 520)">
    <!-- Feature 1 -->
    <g transform="translate(0, 0)">
      <rect x="0" y="0" width="800" height="66" rx="18" fill="url(#cardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.2" />
      <circle cx="760" cy="33" r="15" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2" />
      <path d="M755 32 L759 36 L766 29" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <text x="730" y="40" font-family="Tahoma, Segoe UI, sans-serif" font-size="19" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[0]}</text>
    </g>

    <!-- Feature 2 -->
    <g transform="translate(0, 78)">
      <rect x="0" y="0" width="800" height="66" rx="18" fill="url(#cardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.2" />
      <circle cx="760" cy="33" r="15" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2" />
      <path d="M755 32 L759 36 L766 29" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <text x="730" y="40" font-family="Tahoma, Segoe UI, sans-serif" font-size="19" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[1]}</text>
    </g>

    <!-- Feature 3 -->
    <g transform="translate(0, 156)">
      <rect x="0" y="0" width="800" height="66" rx="18" fill="url(#cardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.2" />
      <circle cx="760" cy="33" r="15" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2" />
      <path d="M755 32 L759 36 L766 29" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <text x="730" y="40" font-family="Tahoma, Segoe UI, sans-serif" font-size="19" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[2]}</text>
    </g>

    <!-- Feature 4 -->
    <g transform="translate(0, 234)">
      <rect x="0" y="0" width="800" height="66" rx="18" fill="url(#cardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.2" />
      <circle cx="760" cy="33" r="15" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2" />
      <path d="M755 32 L759 36 L766 29" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <text x="730" y="40" font-family="Tahoma, Segoe UI, sans-serif" font-size="19" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[3]}</text>
    </g>
  </g>

  <!-- CTA Download Button -->
  <g transform="translate(540, 895)">
    <rect x="-240" y="-36" width="480" height="72" rx="36" fill="url(#primaryGrad)" />
    <g transform="translate(160, 0)">
      <circle cx="0" cy="0" r="18" fill="#ffffff" fill-opacity="0.25" />
      <path d="M-6 -4 L0 2 L6 -4 M0 -6 L0 2 M-8 6 L8 6" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <text x="-15" y="8" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle" direction="rtl">دانلود اپلیکیشن</text>
  </g>

  <!-- Author tag -->
  <text x="540" y="995" font-family="Tahoma, Segoe UI, sans-serif" font-size="19" font-weight="normal" fill="#94a3b8" text-anchor="middle" direction="rtl">توسعه داده شده توسط محمد حسین کرمی | @mhkarami97</text>
</svg>`;
}

// 2. HORIZONTAL BANNER (1200x630)
function generateHorizontalSvg(app) {
  const iconBase64 = getBase64Image(app.iconPath);
  const {
    name,
    slogan,
    category,
    features,
    primaryColor,
    secondaryColor,
    accentColor,
  } = app;
  const categoryBadgeWidth = getBadgeWidth(category, 15, 180, 44);

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="hBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#080c14" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#080c14" />
    </linearGradient>

    <radialGradient id="hGlowLeft" cx="25%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.4" />
      <stop offset="100%" stop-color="${primaryColor}" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="hGlowRight" cx="80%" cy="30%" r="50%">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${accentColor}" stop-opacity="0" />
    </radialGradient>

    <linearGradient id="hPrimaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accentColor}" />
      <stop offset="100%" stop-color="${primaryColor}" />
    </linearGradient>

    <linearGradient id="hCardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02" />
    </linearGradient>

    <filter id="hIconGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="16" stdDeviation="28" flood-color="${primaryColor}" flood-opacity="0.55" />
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="0.7" />
    </filter>

    <clipPath id="hIconClip">
      <rect x="0" y="0" width="200" height="200" rx="46" ry="46" />
    </clipPath>
  </defs>

  <rect width="1200" height="630" fill="url(#hBgGrad)" />
  <rect width="1200" height="630" fill="url(#hGlowLeft)" />
  <rect width="1200" height="630" fill="url(#hGlowRight)" />

  <g opacity="0.04" stroke="#ffffff" stroke-width="1.2">
    <line x1="200" y1="0" x2="200" y2="630" />
    <line x1="400" y1="0" x2="400" y2="630" />
    <line x1="600" y1="0" x2="600" y2="630" />
    <line x1="800" y1="0" x2="800" y2="630" />
    <line x1="1000" y1="0" x2="1000" y2="630" />
    <line x1="0" y1="150" x2="1200" y2="150" />
    <line x1="0" y1="300" x2="1200" y2="300" />
    <line x1="0" y1="450" x2="1200" y2="450" />
  </g>

  <rect x="25" y="25" width="1150" height="580" rx="28" fill="none" stroke="#ffffff" stroke-opacity="0.09" stroke-width="2" />

  <!-- LEFT COLUMN -->
  <g transform="translate(180, 100)">
    <g transform="translate(0, 0)" filter="url(#hIconGlow)">
      <rect x="-4" y="-4" width="208" height="208" rx="50" fill="none" stroke="${accentColor}" stroke-opacity="0.75" stroke-width="3" />
      <g clip-path="url(#hIconClip)">
        <image href="${iconBase64}" width="200" height="200" preserveAspectRatio="xMidYMid slice" />
      </g>
    </g>

    <g transform="translate(100, 245)">
      <rect x="-128" y="-18" width="256" height="36" rx="18" fill="#ffffff" fill-opacity="0.08" stroke="${accentColor}" stroke-opacity="0.4" stroke-width="1" />
      <text x="0" y="6" font-family="Tahoma, Segoe UI, sans-serif" font-size="15" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">📱 معرفی اپلیکیشن پیشنهادی</text>
    </g>

    <g transform="translate(100, 320)">
      <rect x="-140" y="-28" width="280" height="56" rx="28" fill="url(#hPrimaryGrad)" />
      <g transform="translate(95, 0)">
        <circle cx="0" cy="0" r="14" fill="#ffffff" fill-opacity="0.25" />
        <path d="M-5 -3 L0 2 L5 -3 M0 -5 L0 2 M-6 5 L6 5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <text x="-12" y="7" font-family="Tahoma, Segoe UI, sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle" direction="rtl">دانلود اپلیکیشن</text>
    </g>

  </g>

  <!-- RIGHT COLUMN -->
  <g transform="translate(560, 75)">
    <g transform="translate(590, 0)">
      <rect x="${-categoryBadgeWidth}" y="0" width="${categoryBadgeWidth}" height="32" rx="16" fill="${primaryColor}" fill-opacity="0.2" stroke="${primaryColor}" stroke-opacity="0.4" stroke-width="1" />
      <text x="${-categoryBadgeWidth / 2}" y="21" font-family="Tahoma, Segoe UI, sans-serif" font-size="15" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">${category}</text>
    </g>

    <text x="590" y="85" font-family="Tahoma, Segoe UI, sans-serif" font-size="52" font-weight="bold" fill="#ffffff" text-anchor="end" direction="rtl">${name}</text>
    <text x="590" y="130" font-family="Tahoma, Segoe UI, sans-serif" font-size="20" font-weight="normal" fill="#cbd5e1" text-anchor="end" direction="rtl">${slogan}</text>

    <!-- 4 Features -->
    <g transform="translate(590, 160)">
      <g transform="translate(0, 25)">
        <rect x="-590" y="-18" width="590" height="48" rx="14" fill="url(#hCardGrad)" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1" />
        <circle cx="-25" cy="6" r="13" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="1.8" />
        <path d="M-30 5 L-27 8 L-21 2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <text x="-50" y="12" font-family="Tahoma, Segoe UI, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[0]}</text>
      </g>

      <g transform="translate(0, 85)">
        <rect x="-590" y="-18" width="590" height="48" rx="14" fill="url(#hCardGrad)" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1" />
        <circle cx="-25" cy="6" r="13" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="1.8" />
        <path d="M-30 5 L-27 8 L-21 2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <text x="-50" y="12" font-family="Tahoma, Segoe UI, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[1]}</text>
      </g>

      <g transform="translate(0, 145)">
        <rect x="-590" y="-18" width="590" height="48" rx="14" fill="url(#hCardGrad)" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1" />
        <circle cx="-25" cy="6" r="13" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="1.8" />
        <path d="M-30 5 L-27 8 L-21 2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <text x="-50" y="12" font-family="Tahoma, Segoe UI, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[2]}</text>
      </g>

      <g transform="translate(0, 205)">
        <rect x="-590" y="-18" width="590" height="48" rx="14" fill="url(#hCardGrad)" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1" />
        <circle cx="-25" cy="6" r="13" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="1.8" />
        <path d="M-30 5 L-27 8 L-21 2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <text x="-50" y="12" font-family="Tahoma, Segoe UI, sans-serif" font-size="17" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[3]}</text>
      </g>
    </g>

    <text x="590" y="495" font-family="Tahoma, Segoe UI, sans-serif" font-size="16" font-weight="normal" fill="#94a3b8" text-anchor="end" direction="rtl">توسعه داده شده توسط محمد حسین کرمی | mhkarami97.ir</text>
  </g>
</svg>`;
}

// 3. STORY BANNER (1080x1920)
function generateStorySvg(app) {
  const iconBase64 = getBase64Image(app.iconPath);
  const {
    name,
    slogan,
    category,
    features,
    primaryColor,
    secondaryColor,
    accentColor,
  } = app;
  const categoryBadgeWidth = getBadgeWidth(category, 20, 320, 64);

  return `<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#080c14" />
      <stop offset="40%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#05080e" />
    </linearGradient>

    <radialGradient id="sGlowTop" cx="50%" cy="20%" r="50%">
      <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="${primaryColor}" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="sGlowBottom" cx="50%" cy="80%" r="50%">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.3" />
      <stop offset="100%" stop-color="${accentColor}" stop-opacity="0" />
    </radialGradient>

    <linearGradient id="sPrimaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accentColor}" />
      <stop offset="100%" stop-color="${primaryColor}" />
    </linearGradient>

    <linearGradient id="sCardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02" />
    </linearGradient>

    <filter id="sIconGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="24" stdDeviation="36" flood-color="${primaryColor}" flood-opacity="0.6" />
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#000000" flood-opacity="0.8" />
    </filter>

    <clipPath id="sIconClip">
      <rect x="0" y="0" width="240" height="240" rx="56" ry="56" />
    </clipPath>
  </defs>

  <rect width="1080" height="1920" fill="url(#sBgGrad)" />
  <rect width="1080" height="1920" fill="url(#sGlowTop)" />
  <rect width="1080" height="1920" fill="url(#sGlowBottom)" />

  <g opacity="0.04" stroke="#ffffff" stroke-width="1.2">
    <line x1="270" y1="0" x2="270" y2="1920" />
    <line x1="540" y1="0" x2="540" y2="1920" />
    <line x1="810" y1="0" x2="810" y2="1920" />
    <line x1="0" y1="320" x2="1080" y2="320" />
    <line x1="0" y1="640" x2="1080" y2="640" />
    <line x1="0" y1="960" x2="1080" y2="960" />
    <line x1="0" y1="1280" x2="1080" y2="1280" />
    <line x1="0" y1="1600" x2="1080" y2="1600" />
  </g>

  <rect x="40" y="60" width="1000" height="1800" rx="40" fill="none" stroke="#ffffff" stroke-opacity="0.09" stroke-width="2" />

  <!-- Top Pill -->
  <g transform="translate(540, 160)">
    <rect x="-190" y="-24" width="380" height="48" rx="24" fill="#ffffff" fill-opacity="0.08" stroke="${accentColor}" stroke-opacity="0.4" stroke-width="1.5" />
    <text x="0" y="8" font-family="Tahoma, Segoe UI, sans-serif" font-size="20" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">🚀 معرفی اپلیکیشن پیشنهادی</text>
  </g>

  <!-- App Icon -->
  <g transform="translate(420, 260)" filter="url(#sIconGlow)">
    <rect x="-6" y="-6" width="252" height="252" rx="62" fill="none" stroke="${accentColor}" stroke-opacity="0.75" stroke-width="4" />
    <g clip-path="url(#sIconClip)">
      <image href="${iconBase64}" width="240" height="240" preserveAspectRatio="xMidYMid slice" />
    </g>
  </g>

  <!-- App Name -->
  <text x="540" y="580" font-family="Tahoma, Segoe UI, sans-serif" font-size="64" font-weight="bold" fill="#ffffff" text-anchor="middle" direction="rtl">${name}</text>

  <!-- Category Tag -->
  <g transform="translate(540, 635)">
    <rect x="${-categoryBadgeWidth / 2}" y="-20" width="${categoryBadgeWidth}" height="40" rx="20" fill="${primaryColor}" fill-opacity="0.25" stroke="${primaryColor}" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="0" y="8" font-family="Tahoma, Segoe UI, sans-serif" font-size="20" font-weight="bold" fill="${accentColor}" text-anchor="middle" direction="rtl">${category}</text>
  </g>

  <!-- Slogan -->
  <text x="540" y="720" font-family="Tahoma, Segoe UI, sans-serif" font-size="26" font-weight="normal" fill="#cbd5e1" text-anchor="middle" direction="rtl">${slogan}</text>

  <!-- Feature Cards -->
  <g transform="translate(100, 780)">
    <g transform="translate(0, 0)">
      <rect x="0" y="0" width="880" height="120" rx="24" fill="url(#sCardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" />
      <circle cx="810" cy="60" r="22" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2.5" />
      <path d="M802 59 L808 65 L818 55" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="760" y="68" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[0]}</text>
    </g>

    <g transform="translate(0, 145)">
      <rect x="0" y="0" width="880" height="120" rx="24" fill="url(#sCardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" />
      <circle cx="810" cy="60" r="22" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2.5" />
      <path d="M802 59 L808 65 L818 55" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="760" y="68" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[1]}</text>
    </g>

    <g transform="translate(0, 290)">
      <rect x="0" y="0" width="880" height="120" rx="24" fill="url(#sCardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" />
      <circle cx="810" cy="60" r="22" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2.5" />
      <path d="M802 59 L808 65 L818 55" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="760" y="68" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[2]}</text>
    </g>

    <g transform="translate(0, 435)">
      <rect x="0" y="0" width="880" height="120" rx="24" fill="url(#sCardGrad)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" />
      <circle cx="810" cy="60" r="22" fill="${primaryColor}" fill-opacity="0.3" stroke="${accentColor}" stroke-width="2.5" />
      <path d="M802 59 L808 65 L818 55" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="760" y="68" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="bold" fill="#f8fafc" text-anchor="end" direction="rtl">${features[3]}</text>
    </g>
  </g>

  <!-- CTA Download Button -->
  <g transform="translate(540, 1530)">
    <rect x="-320" y="-55" width="640" height="110" rx="55" fill="url(#sPrimaryGrad)" />
    <g transform="translate(220, 0)">
      <circle cx="0" cy="0" r="26" fill="#ffffff" fill-opacity="0.25" />
      <path d="M-9 -6 L0 3 L9 -6 M0 -9 L0 3 M-11 9 L11 9" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <text x="-25" y="11" font-family="Tahoma, Segoe UI, sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle" direction="rtl">دانلود اپلیکیشن</text>
  </g>

  <text x="540" y="1670" font-family="Tahoma, Segoe UI, sans-serif" font-size="24" font-weight="600" fill="${accentColor}" text-anchor="middle" direction="rtl">🔗 لینک دانلود در استوری / بیو پیج قرار دارد</text>

  <text x="540" y="1780" font-family="Tahoma, Segoe UI, sans-serif" font-size="22" font-weight="normal" fill="#94a3b8" text-anchor="middle" direction="rtl">توسعه داده شده توسط محمد حسین کرمی | @mhkarami97</text>
</svg>`;
}

// 4. CAPTIONS GENERATOR
function generateCaptions(app) {
  const {
    name,
    slogan,
    category,
    description,
    features,
    bazaarLink,
    webLink,
    hashtags,
  } = app;

  const tagsStr = hashtags.join(' ');
  const webLinkSection = webLink ? `🌐 **نسخه وب:**\n${webLink}\n\n` : '';
  const webLinkInsta = webLink ? `🌐 نسخه وب: ${webLink}\n` : '';

  const instaText = `✨ ${name} | ${slogan} ✨

${description}

اگر دنبال یک اپلیکیشن حرفه‌ای، سبک و سریع در حوزه «${category}» هستید، پیشنهاد می‌کنم حتماً «${name}» رو امتحان کنید! 🚀

🌟 امکانات و قابلیت‌های کلیدی:
🔹 ${features[0]}
🔹 ${features[1]}
🔹 ${features[2]}
🔹 ${features[3]}

💡 کاملاً بهینه‌سازی شده و بسیار سبک.

📲 نحوه دانلود و نصب:
📥 لینک مستقیم دانلود اپلیکیشن در استوری و بیو پیج قرار گرفته است.
🔍 یا می‌توانید در کافه بازار عنوان «${name}» را جستجو کنید.
🔗 لینک کافه بازار:
${bazaarLink}
${webLinkInsta}
💬 نظر، انتقاد یا پیشنهادی برای ارتقای این اپلیکیشن دارید؟ مشتاقانه در کامنت‌ها منتظرتونم! 👇❤️

──────────────────
${tagsStr} #کافه_بازار #اپلیکیشن_ایرانی #اندروید #توسعه_دهنده #برنامه_نویسی #محمد_حسین_کرمی`;

  const telegramText = `📱 **${name} | ${slogan}**
🏷 *دسته‌بندی:* ${category}

${description}

✨ **امکانات و ویژگی‌های اصلی:**
▫️ ${features[0]}
▫️ ${features[1]}
▫️ ${features[2]}
▫️ ${features[3]}

💎 *بسیار سبک و کم‌حجم*

📥 **دانلود اپلیکیشن:**
👇 روی لینک زیر کلیک کنید:
🔗 ${bazaarLink}

${webLinkSection}━━━━━━━━━━━━━━━
📢 کانال: @mhkarami_97
👤 ارتباط با من: @mhkarami97`;

  return {
    markdown: `# ${name} (${category})

> **شعار:** ${slogan}  
> **لینک کافه بازار:** [${name} در کافه بازار](${bazaarLink})  
${webLink ? `> **نسخه وب:** [وب‌سایت](${webLink})  ` : ''}

---

## 📱 متن پیشنهادی برای پست اینستاگرام (Instagram Caption)

\`\`\`text
${instaText}
\`\`\`

---

## 📢 متن پیشنهادی برای کانال تلگرام (Telegram Post)

\`\`\`text
${telegramText}
\`\`\`
`,
    instaText,
    telegramText,
  };
}

// LIGHT THEME VARIANT
function toLightSvg(svg, app) {
  const { primaryColor, secondaryColor, accentColor } = app;
  const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const textAccentFill = new RegExp(
    `(<text[^>]*fill=")${escapeRegex(accentColor)}(")`,
    'g',
  );
  const titleFill = new RegExp(
    `(<text[^>]*fill=")#ffffff("[^>]*>${escapeRegex(app.name)}</text>)`,
    'g',
  );

  return svg
    .replace(/stop-color="#080c14"/g, 'stop-color="#f8fafc"')
    .replace(/stop-color="#0f172a"/g, 'stop-color="#eef2ff"')
    .replace(/stop-color="#05080e"/g, 'stop-color="#f1f5f9"')
    .replace(/flood-opacity="0\.7"/g, 'flood-opacity="0.18"')
    .replace(/flood-opacity="0\.8"/g, 'flood-opacity="0.2"')
    .replace(/stop-opacity="0\.38"/g, 'stop-opacity="0.16"')
    .replace(/stop-opacity="0\.45"/g, 'stop-opacity="0.18"')
    .replace(/stop-opacity="0\.22"/g, 'stop-opacity="0.12"')
    .replace(/stop-opacity="0\.3"/g, 'stop-opacity="0.14"')
    .replace(/stop-opacity="0\.25"/g, 'stop-opacity="0.12"')
    .replace(
      /<g opacity="0\.04" stroke="#ffffff"/g,
      '<g opacity="0.05" stroke="#0f172a"',
    )
    .replace(
      /stroke="#ffffff" stroke-opacity="0\.09"/g,
      'stroke="#0f172a" stroke-opacity="0.1"',
    )
    .replace(
      /stop-color="#ffffff" stop-opacity="0\.07"/g,
      'stop-color="#ffffff" stop-opacity="0.9"',
    )
    .replace(
      /stop-color="#ffffff" stop-opacity="0\.08"/g,
      'stop-color="#ffffff" stop-opacity="0.9"',
    )
    .replace(
      /stop-color="#ffffff" stop-opacity="0\.02"/g,
      'stop-color="#ffffff" stop-opacity="0.6"',
    )
    .replace(
      /fill="#ffffff" fill-opacity="0\.07"/g,
      'fill="#ffffff" fill-opacity="0.85"',
    )
    .replace(
      /fill="#ffffff" fill-opacity="0\.08"/g,
      'fill="#ffffff" fill-opacity="0.85"',
    )
    .replace(
      /stroke="#ffffff" stroke-opacity="0\.1"/g,
      'stroke="#0f172a" stroke-opacity="0.1"',
    )
    .replace(
      /stroke="#ffffff" stroke-opacity="0\.08"/g,
      'stroke="#0f172a" stroke-opacity="0.1"',
    )
    .replace(
      new RegExp(
        `fill="${escapeRegex(primaryColor)}" fill-opacity="0\\.3"`,
        'g',
      ),
      `fill="${primaryColor}" fill-opacity="1"`,
    )
    .replace(/fill="#f8fafc"/g, 'fill="#0f172a"')
    .replace(/fill="#cbd5e1"/g, 'fill="#334155"')
    .replace(/fill="#94a3b8"/g, 'fill="#64748b"')
    .replace(textAccentFill, `$1${secondaryColor}$2`)
    .replace(titleFill, '$1#0f172a$2');
}

// MAIN BUILDER
const shareDir = path.resolve('public/share');
if (!fs.existsSync(shareDir)) {
  fs.mkdirSync(shareDir, { recursive: true });
}

console.log(`Starting generation for ${appsData.length} applications...`);

const resvgOpts = {
  font: {
    loadSystemFonts: true,
    defaultFontFamily: 'Tahoma',
  },
};

const catalog = [];

for (const app of appsData) {
  const appDir = path.join(shareDir, app.slug);
  if (!fs.existsSync(appDir)) {
    fs.mkdirSync(appDir, { recursive: true });
  }

  console.log(
    `[${app.id}/${appsData.length}] Generating assets for ${app.name} (${app.slug})...`,
  );

  const bannerKinds = [
    ['square', generateSquareSvg],
    ['horizontal', generateHorizontalSvg],
    ['story', generateStorySvg],
  ];

  for (const [kind, generator] of bannerKinds) {
    for (const theme of ['dark', 'light']) {
      const svg = generator(app);
      const themedSvg = theme === 'light' ? toLightSvg(svg, app) : svg;
      const suffix = theme === 'light' ? '-light' : '';
      const baseName = `banner-${kind}${suffix}`;
      fs.writeFileSync(path.join(appDir, `${baseName}.svg`), themedSvg, 'utf8');
      const png = new Resvg(themedSvg, resvgOpts).render().asPng();
      fs.writeFileSync(path.join(appDir, `${baseName}.png`), png);
    }
  }

  // 4. Captions
  const { markdown, instaText, telegramText } = generateCaptions(app);
  fs.writeFileSync(path.join(appDir, 'captions.md'), markdown, 'utf8');
  fs.writeFileSync(
    path.join(appDir, 'captions.txt'),
    `=== متن اینستاگرام ===\n\n${instaText}\n\n====================\n\n=== متن تلگرام ===\n\n${telegramText}\n`,
    'utf8',
  );

  catalog.push({
    id: app.id,
    slug: app.slug,
    name: app.name,
    category: app.category,
    slogan: app.slogan,
    iconPath: app.iconPath,
    bazaarLink: app.bazaarLink,
    webLink: app.webLink,
    primaryColor: app.primaryColor,
    accentColor: app.accentColor,
    instaText,
    telegramText,
  });
}

// 5. Generate README.md
let readmeContent = `# گنجینه بنرها و متون تبلیغاتی اپلیکیشن‌های موبایل (محمد حسین کرمی)

این پوشه شامل بنرهای باکیفیت و حرفه‌ای (در ۳ فرمت **مربعی**، **افقی** و **عمودی/استوری**، هر کدام در دو نسخه‌ی **تیره** و **روشن**) به همراه متن‌های استاندارد و آماده برای انتشار در **اینستاگرام** و **تلگرام** برای تمامی ${appsData.length} اپلیکیشن موبایل موجود در وب‌سایت است.

---

## 🎨 فرمت‌های بنر تولید شده برای هر اپلیکیشن:
1. **بنر مربعی (\`banner-square.png\` & \`.svg\`):** ابعاد 1080×1080 پیکسل — مناسب پست‌های اسلایدی و تکی اینستاگرام و بنرهای مربعی تلگرام (نسخه روشن: \`banner-square-light.png\` & \`.svg\`).
2. **بنر افقی (\`banner-horizontal.png\` & \`.svg\`):** ابعاد 1200×630 پیکسل — مناسب پست‌های کانال تلگرام، پیش‌نمایش لینک‌ها و بنرهای افقی وب (نسخه روشن: \`banner-horizontal-light.png\` & \`.svg\`).
3. **بنر استوری (\`banner-story.png\` & \`.svg\`):** ابعاد 1080×1920 پیکسل (9:16) — مناسب استوری اینستاگرام و استوری تلگرام با استیکر لینک کافه بازار (نسخه روشن: \`banner-story-light.png\` & \`.svg\`).
4. **متن‌های تبلیغاتی (\`captions.md\` & \`captions.txt\`):** شامل متن اختصاصی اینستاگرام (با هوک، هشتگ‌ها، ایموجی‌ها) و تلگرام (فرمت مارک‌داون تمیز).

---

## 📱 فهرست تمامی اپلیکیشن‌ها (${appsData.length} اپلیکیشن):

| # | نام اپلیکیشن | دسته‌بندی | شعار | پوشه اختصاصی | لینک کافه بازار |
|---|---|---|---|---|---|
`;

for (const c of catalog) {
  readmeContent += `| ${c.id} | **${c.name}** | ${c.category} | ${c.slogan} | [\`${c.slug}\`](./${c.slug}/) | [مشاهده در کافه بازار](${c.bazaarLink}) |\n`;
}

readmeContent += `\n---\n\n## 🌐 پیش‌نمایش تعاملی و کپی یک‌کلیکه:\nبرای مشاهده تمامی بنرها و کپی متن‌ها با یک کلیک، فایل [index.html](./index.html) را در مرورگر باز کنید یا از طریق آدرس \`/share/\` به آن دسترسی داشته باشید.\n`;

fs.writeFileSync(path.join(shareDir, 'README.md'), readmeContent, 'utf8');

// 6. Generate interactive index.html
const catalogJson = JSON.stringify(catalog);

const indexHtml = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>مرکز انتشار و معرفی اپلیکیشن‌ها | محمد حسین کرمی</title>
  <meta name="description" content="مرکز انتشار و معرفی اپلیکیشن‌ها و وب‌سایت‌های محمد حسین کرمی" />
  <link rel="canonical" href="https://mhkarami97.ir/share/" />
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="stylesheet" href="/fonts/Vazirmatn-font-face.css">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      font-family: 'Vazirmatn', Tahoma, sans-serif;
      background: #090d16;
      color: #f1f5f9;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.05);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 3px;
    }
    .glass-card {
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .glass-card:hover {
      transform: translateY(-4px);
      border-color: rgba(111, 72, 255, 0.4);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(111, 72, 255, 0.2);
    }
  </style>
</head>
<body class="min-h-screen custom-scrollbar pb-20">

  <!-- Toast Notification -->
  <div id="toast" class="fixed bottom-6 right-6 z-50 transform translate-y-24 opacity-0 transition-all duration-300 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
    <span id="toast-msg" class="font-medium">متن با موفقیت کپی شد!</span>
  </div>

  <!-- Header -->
  <header class="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <a href="/" class="flex items-center gap-3 hover:opacity-80 transition">
          <img src="/favicon.png" alt="Logo" class="w-10 h-10 rounded-xl shadow-lg border border-white/20">
          <div>
            <h1 class="text-xl font-bold bg-gradient-to-r from-violet-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              مرکز اشتراک و معرفی اپلیکیشن‌ها
            </h1>
            <p class="text-xs text-slate-400">محمد حسین کرمی | آماده برای انتشار در اینستاگرام و تلگرام</p>
          </div>
        </a>
      </div>

      <!-- Search & Filter -->
      <div class="flex items-center gap-3 w-full md:w-auto">
        <div class="relative w-full md:w-80">
          <input type="text" id="searchInput" placeholder="جستجوی نام یا دسته‌بندی..." 
                 class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition">
          <svg class="w-5 h-5 absolute right-3 top-3 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
        <span id="appCount" class="text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30 px-3 py-2 rounded-xl whitespace-nowrap font-medium">${appsData.length} اپلیکیشن</span>
      </div>
    </div>
  </header>

  <!-- Main Hero -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-4">
    <div class="glass-card rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-violet-900/30 via-slate-900/50 to-sky-900/20">
      <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-2">🚀 دارایی‌های سوشال مدیا برای ${appsData.length} اپلیکیشن</h2>
      <p class="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
        برای هر اپلیکیشن ۳ سایز بنر باکیفیت بالا (<strong>مربعی ۱۰۸۰×۱۰۸۰</strong>، <strong>افقی ۱۲۰۰×۶۳۰</strong>، و <strong>استوری ۱۰۸۰×۱۹۲۰</strong>) 
        همراه با متون آماده معرفی برای اینستاگرام و تلگرام ایجاد شده است. با یک کلیک می‌توانید متن‌ها را کپی و بنرها را دانلود کنید.
      </p>
    </div>
  </div>

  <!-- Apps Grid -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6">
    <div id="appsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- Populated via JS -->
    </div>
  </main>

  <!-- Image Preview Modal -->
  <div id="modal" class="fixed inset-0 z-50 bg-black/85 backdrop-blur-md hidden flex items-center justify-center p-4">
    <div class="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center">
      <button onclick="closeModal()" class="absolute -top-12 left-0 text-white/70 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
      <img id="modalImg" src="" alt="Preview" class="max-h-[80vh] rounded-2xl shadow-2xl border border-white/20 object-contain">
      <div id="modalTitle" class="mt-4 text-center text-white text-base font-semibold"></div>
    </div>
  </div>

  <!-- Text Preview Modal -->
  <div id="textModal" class="fixed inset-0 z-50 bg-black/85 backdrop-blur-md hidden flex items-center justify-center p-4">
    <div class="relative max-w-2xl w-full max-h-[85vh] bg-slate-900 border border-white/20 rounded-3xl p-6 flex flex-col">
      <div class="flex items-center justify-between pb-4 border-b border-white/10">
        <h3 id="textModalTitle" class="text-lg font-bold text-white"></h3>
        <button onclick="closeTextModal()" class="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto custom-scrollbar my-4">
        <pre id="textModalBody" class="text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed bg-black/40 p-4 rounded-2xl border border-white/5"></pre>
      </div>
      <div class="flex justify-end gap-3 pt-2">
        <button id="copyModalBtn" class="bg-violet-600 hover:bg-violet-700 text-white font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2">
          <span>کپی متن</span>
        </button>
        <button onclick="closeTextModal()" class="bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-2.5 rounded-xl transition">بستن</button>
      </div>
    </div>
  </div>

  <script>
    const apps = ${catalogJson};

    function renderApps(list) {
      const grid = document.getElementById('appsGrid');
      document.getElementById('appCount').innerText = list.length + ' اپلیکیشن';

      if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-16 text-center text-slate-500 text-lg">اپلیکیشنی با این مشخصات پیدا نشد.</div>';
        return;
      }

      grid.innerHTML = list.map(app => \`
        <div class="glass-card rounded-3xl p-5 flex flex-col justify-between" style="border-top: 3px solid \${app.accentColor};">
          <!-- Top Row -->
          <div>
            <div class="flex items-center justify-between gap-3 mb-4">
              <div class="flex items-center gap-3">
                <img src="/share/\${app.slug}/banner-square.png" alt="\${app.name}" class="w-14 h-14 rounded-2xl shadow-lg border border-white/20 object-cover cursor-pointer hover:scale-105 transition" onclick="openModal('/share/\${app.slug}/banner-square.png', '\${app.name} - بنر مربعی')">
                <div>
                  <h3 class="font-bold text-lg text-white flex items-center gap-2">
                    \${app.name}
                    <span class="text-xs px-2 py-0.5 rounded-md bg-white/10 text-slate-300 font-normal">#\${app.id}</span>
                  </h3>
                  <span class="text-xs font-medium" style="color: \${app.accentColor};">\${app.category}</span>
                </div>
              </div>
              <a href="\${app.bazaarLink}" target="_blank" class="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 px-2.5 py-1.5 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap">
                <span>کافه بازار</span>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
              </a>
            </div>

            <p class="text-xs text-slate-300 leading-relaxed line-clamp-2 mb-4 bg-white/5 p-2.5 rounded-xl border border-white/5">
              \${app.slogan}
            </p>

            <!-- Banner Previews Row -->
            <div class="grid grid-cols-3 gap-2 mb-4">
              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-square.png', '\${app.name} - بنر مربعی')">
                <div class="aspect-square rounded-xl bg-slate-800 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-square.png" alt="Square" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">مربعی (پست)</span>
              </div>

              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-horizontal.png', '\${app.name} - بنر افقی')">
                <div class="aspect-square rounded-xl bg-slate-800 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-horizontal.png" alt="Horizontal" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">افقی (تلگرام)</span>
              </div>

              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-story.png', '\${app.name} - بنر استوری')">
                <div class="aspect-square rounded-xl bg-slate-800 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-story.png" alt="Story" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">استوری (9:16)</span>
              </div>
            </div>

            <!-- Light Banner Previews Row -->
            <div class="grid grid-cols-3 gap-2 mb-4">
              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-square-light.png', '\${app.name} - بنر مربعی روشن')">
                <div class="aspect-square rounded-xl bg-slate-200 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-square-light.png" alt="Square light" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">مربعی روشن</span>
              </div>

              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-horizontal-light.png', '\${app.name} - بنر افقی روشن')">
                <div class="aspect-square rounded-xl bg-slate-200 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-horizontal-light.png" alt="Horizontal light" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">افقی روشن</span>
              </div>

              <div class="text-center group cursor-pointer" onclick="openModal('/share/\${app.slug}/banner-story-light.png', '\${app.name} - بنر استوری روشن')">
                <div class="aspect-square rounded-xl bg-slate-200 border border-white/10 overflow-hidden relative group-hover:border-violet-500 transition">
                  <img src="/share/\${app.slug}/banner-story-light.png" alt="Story light" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-xs text-white">مشاهده</div>
                </div>
                <span class="text-[11px] text-slate-400 mt-1 block">استوری روشن</span>
              </div>
            </div>
          </div>

          <!-- Bottom Action Buttons -->
          <div class="space-y-2 pt-2 border-t border-white/10">
            <!-- Copy Buttons -->
            <div class="grid grid-cols-2 gap-2">
              <button onclick="copyText(\${app.id}, 'insta')" class="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-pink-900/20">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                <span>کپی اینستاگرام</span>
              </button>

              <button onclick="copyText(\${app.id}, 'tele')" class="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-sky-900/20">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                <span>کپی تلگرام</span>
              </button>
            </div>

            <!-- Download Links -->
            <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>دانلود:</span>
              <div class="flex items-center gap-2">
                <a href="/share/\${app.slug}/banner-square.png" download="\${app.name}-square.png" class="hover:text-violet-400 hover:underline">مربعی</a>
                <span>•</span>
                <a href="/share/\${app.slug}/banner-horizontal.png" download="\${app.name}-horizontal.png" class="hover:text-violet-400 hover:underline">افقی</a>
                <span>•</span>
                <a href="/share/\${app.slug}/banner-story.png" download="\${app.name}-story.png" class="hover:text-violet-400 hover:underline">استوری</a>
                <span>•</span>
                <a href="/share/\${app.slug}/banner-square-light.png" download="\${app.name}-square-light.png" class="hover:text-violet-400 hover:underline">مربعی روشن</a>
                <span>•</span>
                <a href="/share/\${app.slug}/banner-horizontal-light.png" download="\${app.name}-horizontal-light.png" class="hover:text-violet-400 hover:underline">افقی روشن</a>
                <span>•</span>
                <a href="/share/\${app.slug}/banner-story-light.png" download="\${app.name}-story-light.png" class="hover:text-violet-400 hover:underline">استوری روشن</a>
              </div>
            </div>
          </div>
        </div>
      \`).join('');
    }

    renderApps(apps);

    // Search filter
    document.getElementById('searchInput').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = apps.filter(a => a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q) || a.slogan.toLowerCase().includes(q));
      renderApps(filtered);
    });

    // Toast
    function showToast(text) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-msg').innerText = text;
      toast.classList.remove('translate-y-24', 'opacity-0');
      setTimeout(() => {
        toast.classList.add('translate-y-24', 'opacity-0');
      }, 2500);
    }

    // Copy Text
    function copyText(appId, type) {
      const app = apps.find(a => a.id === appId);
      if (!app) return;
      const text = type === 'insta' ? app.instaText : app.telegramText;
      const title = type === 'insta' ? 'متن اینستاگرام ' + app.name : 'متن تلگرام ' + app.name;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast('متن ' + (type === 'insta' ? 'اینستاگرام' : 'تلگرام') + ' کپی شد!');
        }).catch(() => {
          openTextModal(title, text);
        });
      } else {
        openTextModal(title, text);
      }
    }

    // Modals
    function openModal(src, title) {
      document.getElementById('modalImg').src = src;
      document.getElementById('modalTitle').innerText = title;
      document.getElementById('modal').classList.remove('hidden');
    }
    function closeModal() {
      document.getElementById('modal').classList.add('hidden');
    }

    function openTextModal(title, text) {
      document.getElementById('textModalTitle').innerText = title;
      document.getElementById('textModalBody').innerText = text;
      document.getElementById('copyModalBtn').onclick = () => {
        navigator.clipboard.writeText(text);
        showToast('متن کپی شد!');
        closeTextModal();
      };
      document.getElementById('textModal').classList.remove('hidden');
    }
    function closeTextModal() {
      document.getElementById('textModal').classList.add('hidden');
    }

    // Close modal on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeTextModal();
      }
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(shareDir, 'index.html'), indexHtml, 'utf8');

console.log('✅ ALL ASSETS GENERATED SUCCESSFULLY!');
console.log(
  `Generated banners and captions for ${catalog.length} apps in public/share/`,
);
