import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBug,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaCommentDots,
  FaEnvelope,
  FaExclamationTriangle,
  FaHandshake,
  FaImage,
  FaInfoCircle,
  FaInstagram,
  FaLightbulb,
  FaLink,
  FaMobileAlt,
  FaPaperPlane,
  FaQuestionCircle,
  FaSearch,
  FaSpinner,
  FaTelegram,
  FaTimes,
  FaTrashAlt,
  FaWhatsapp,
} from 'react-icons/fa';
import { useLanguage, type TFunction } from '../../i18n';
import type { Theme } from '../../theme';
import Footer from '../footer';
import LanguageSwitcher from '../language-switcher';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xvkanyvw';
const MAX_INPUT_IMAGE_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB pre-compression limit
const TARGET_BASE64_MAX_CHARS = 58000; // ~43 KB binary, safe for Formspree JSON & Gmail

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as
  string | undefined;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env
  .VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

type CategoryId = 'bug' | 'feature' | 'collaboration' | 'question' | 'other';
type ReplyChannel = 'email' | 'telegram' | 'instagram' | 'whatsapp';
type ImageMode = 'upload' | 'url';

interface CategoryOption {
  id: CategoryId;
  label: string;
  shortLabel: string;
  titlePlaceholder: string;
  descriptionHint: string;
  badgeClass: string;
  icon: React.ReactNode;
}

const CATEGORY_META: Array<{
  id: CategoryId;
  badgeClass: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'bug',
    badgeClass: 'text-error bg-error/10 border-error/25',
    icon: <FaBug className="w-4 h-4" />,
  },
  {
    id: 'feature',
    badgeClass: 'text-amber-700 bg-amber-500/15 border-amber-500/30',
    icon: <FaLightbulb className="w-4 h-4" />,
  },
  {
    id: 'collaboration',
    badgeClass: 'text-emerald-700 bg-emerald-500/15 border-emerald-500/30',
    icon: <FaHandshake className="w-4 h-4" />,
  },
  {
    id: 'question',
    badgeClass: 'text-sky-700 bg-sky-500/15 border-sky-500/30',
    icon: <FaQuestionCircle className="w-4 h-4" />,
  },
  {
    id: 'other',
    badgeClass: 'text-primary bg-primary/10 border-primary/25',
    icon: <FaCommentDots className="w-4 h-4" />,
  },
];

interface ContactPageProps {
  onNavigateHome?: () => void;
  ownerEmail?: string;
  ownerTelegram?: string;
  apps?: Array<{ name: string }>;
  /** Localized site footer HTML; when present, the home-page footer style is used. */
  footer?: string | null;
  theme?: Theme;
  onToggleTheme?: () => void;
}

interface ProcessedImage {
  file: File;
  fileName: string;
  originalSize: number;
  compressedSize: number;
  base64DataUrl: string;
  width: number;
  height: number;
}

interface SubmittedSummary {
  categoryLabel: string;
  appName: string;
  title: string;
  email: string;
  mobile: string;
  replyMethodLabel: string;
  imageSummary: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function estimateBase64Bytes(dataUrl: string): number {
  const base64Part = dataUrl.split(',')[1] || '';
  return Math.round((base64Part.length * 3) / 4);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeTelegramId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://t.me/') ||
    trimmed.startsWith('http://t.me/')
  ) {
    const handle = trimmed
      .replace(/^https?:\/\/t\.me\//i, '')
      .split(/[/?#]/)[0];
    return handle ? `@${handle.replace(/^@/, '')}` : '';
  }
  if (trimmed.startsWith('t.me/')) {
    const handle = trimmed.replace(/^t\.me\//i, '').split(/[/?#]/)[0];
    return handle ? `@${handle.replace(/^@/, '')}` : '';
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

function isValidTelegramId(raw: string): boolean {
  const normalized = normalizeTelegramId(raw);
  return /^@[a-zA-Z0-9_]{4,32}$/.test(normalized);
}

function normalizeInstagramId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const urlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#\s]+)/i,
  );
  const handle = (urlMatch ? urlMatch[1] : trimmed).replace(/^@/, '');
  return handle ? `@${handle}` : '';
}

function isValidInstagramId(raw: string): boolean {
  return /^@[a-zA-Z0-9._]{1,30}$/.test(normalizeInstagramId(raw));
}

function normalizeWhatsappId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const linkMatch = trimmed.match(
    /(?:wa\.me\/|api\.whatsapp\.com\/send\/?\?phone=)([0-9+\s()-]+)/i,
  );
  const source = linkMatch ? linkMatch[1] : trimmed;
  let digits = toLatinDigits(source).replace(/\D/g, '').replace(/^00/, '');
  // Convert local Iranian mobile numbers (09xxxxxxxxx) to international form.
  if (/^09\d{9}$/.test(digits)) {
    digits = `98${digits.slice(1)}`;
  }
  return digits;
}

function isValidWhatsappId(raw: string): boolean {
  return /^\d{8,15}$/.test(normalizeWhatsappId(raw));
}

function normalizeWhatsappUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '');
}

function isValidWhatsappUsername(raw: string): boolean {
  const username = normalizeWhatsappUsername(raw);
  if (!username || username.length > 35) return false;
  if (!/^[A-Za-z]/.test(username)) return false;
  if (!/^[A-Za-z0-9._]+$/.test(username)) return false;
  if (username.includes('..')) return false;
  return true;
}

function isValidWhatsappUsernameKey(raw: string): boolean {
  return /^[A-Za-z0-9]{4,6}$/.test(toLatinDigits(raw.trim()));
}

function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
}

function isValidIranianMobile(raw: string): boolean {
  const digits = toLatinDigits(raw).replace(/[\s()-]/g, '');
  return /^(?:\+98|0098|98|0)?9\d{9}$/.test(digits);
}

async function compressImageToBase64(
  file: File,
  t: TFunction,
): Promise<ProcessedImage> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(t('contact.errorImageRead')));
      image.src = objectUrl;
    });

    const attempts: Array<{ maxDim: number; quality: number }> = [
      { maxDim: 900, quality: 0.72 },
      { maxDim: 760, quality: 0.6 },
      { maxDim: 640, quality: 0.5 },
      { maxDim: 500, quality: 0.42 },
      { maxDim: 400, quality: 0.35 },
    ];

    let bestDataUrl = '';
    let finalWidth = img.naturalWidth || img.width;
    let finalHeight = img.naturalHeight || img.height;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error(t('contact.errorBrowserImage'));
    }

    for (const attempt of attempts) {
      const origW = img.naturalWidth || img.width;
      const origH = img.naturalHeight || img.height;
      const scale = Math.min(1, attempt.maxDim / Math.max(origW, origH));
      const targetW = Math.max(1, Math.round(origW * scale));
      const targetH = Math.max(1, Math.round(origH * scale));

      canvas.width = targetW;
      canvas.height = targetH;

      // White background prevents transparent PNGs from turning black in JPEG
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
      bestDataUrl = dataUrl;
      finalWidth = targetW;
      finalHeight = targetH;

      if (dataUrl.length <= TARGET_BASE64_MAX_CHARS) {
        break;
      }
    }

    return {
      file,
      fileName: file.name,
      originalSize: file.size,
      compressedSize: estimateBase64Bytes(bestDataUrl),
      base64DataUrl: bestDataUrl,
      width: finalWidth,
      height: finalHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadToCloudinary(file: File, t: TFunction): Promise<string> {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary is not configured.');
  }

  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: data,
    },
  );

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.secure_url) {
    throw new Error(json?.error?.message || t('contact.uploadError'));
  }

  return json.secure_url as string;
}

const ContactPage: React.FC<ContactPageProps> = ({
  onNavigateHome,
  apps = [],
  footer,
  theme,
  onToggleTheme,
}) => {
  const { language, dir, t, localizePath } = useLanguage();
  const categories = useMemo<CategoryOption[]>(
    () =>
      CATEGORY_META.map((meta) => ({
        ...meta,
        label: t(`contact.cat.${meta.id}`),
        shortLabel: t(`contact.cat.${meta.id}Short`),
        titlePlaceholder: t(`contact.cat.${meta.id}Title`),
        descriptionHint: t(`contact.cat.${meta.id}Hint`),
      })),
    [t],
  );
  const [category, setCategory] = useState<CategoryId>('bug');
  const [appName, setAppName] = useState<string>('');
  const [isAppListOpen, setIsAppListOpen] = useState<boolean>(false);
  const [highlightedAppIndex, setHighlightedAppIndex] = useState<number>(-1);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [mobile, setMobile] = useState<string>('');
  const [replyChannels, setReplyChannels] = useState<ReplyChannel[]>(['email']);
  const [telegramId, setTelegramId] = useState<string>('');
  const [instagramId, setInstagramId] = useState<string>('');
  const [whatsappId, setWhatsappId] = useState<string>('');
  const [whatsappUsername, setWhatsappUsername] = useState<string>('');
  const [whatsappUsernameKey, setWhatsappUsernameKey] = useState<string>('');
  const [honeypot, setHoneypot] = useState<string>('');

  const [imageMode, setImageMode] = useState<ImageMode>('upload');
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(
    null,
  );
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] =
    useState<SubmittedSummary | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const appPickerRef = useRef<HTMLDivElement | null>(null);

  const appOptions = useMemo(() => {
    const unique = new Set<string>();
    apps.forEach((app) => {
      const name = app?.name?.trim();
      if (name) unique.add(name);
    });
    return Array.from(unique);
  }, [apps]);
  const filteredApps = useMemo(() => {
    const query = appName.trim().toLowerCase();
    if (!query) return appOptions;
    return appOptions.filter((name) => name.toLowerCase().includes(query));
  }, [appName, appOptions]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', 'procyon');
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qCategory = params.get('category') as CategoryId | null;
      const qTitle = params.get('title');
      const qApp = params.get('app');
      if (
        qCategory &&
        CATEGORY_META.some((catOption) => catOption.id === qCategory)
      ) {
        setCategory(qCategory);
      }
      if (qTitle) {
        setTitle(qTitle);
      }
      if (qApp) {
        setAppName(qApp.slice(0, 80));
      }
    }
  }, []);

  const activeCategory =
    categories.find((item) => item.id === category) || categories[0];

  const handleSelectFile = async (file: File | null | undefined) => {
    setErrorMessage(null);
    if (!file) return;

    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      setErrorMessage(t('contact.errorFileType'));
      return;
    }

    if (file.size > MAX_INPUT_IMAGE_SIZE_BYTES) {
      setErrorMessage(
        t('contact.errorFileSize', { size: formatBytes(file.size) }),
      );
      return;
    }

    setIsProcessingImage(true);
    try {
      const processed = await compressImageToBase64(file, t);
      setProcessedImage(processed);
      setImageMode('upload');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : t('contact.errorImageProcess'),
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveFile = () => {
    setProcessedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const selectApp = (name: string) => {
    setAppName(name);
    setIsAppListOpen(false);
    setHighlightedAppIndex(-1);
  };

  const handleAppKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsAppListOpen(true);
      setHighlightedAppIndex((prev) =>
        filteredApps.length === 0 ? -1 : (prev + 1) % filteredApps.length,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsAppListOpen(true);
      setHighlightedAppIndex((prev) =>
        filteredApps.length === 0
          ? -1
          : prev <= 0
            ? filteredApps.length - 1
            : prev - 1,
      );
    } else if (e.key === 'Enter') {
      if (
        isAppListOpen &&
        highlightedAppIndex >= 0 &&
        filteredApps[highlightedAppIndex]
      ) {
        e.preventDefault();
        selectApp(filteredApps[highlightedAppIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsAppListOpen(false);
      setHighlightedAppIndex(-1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const pastedFile = item.getAsFile();
        if (pastedFile) {
          void handleSelectFile(pastedFile);
          break;
        }
      }
    }
  };

  const isChannelSelected = (channel: ReplyChannel) =>
    replyChannels.includes(channel);

  const toggleReplyChannel = (channel: ReplyChannel) => {
    setReplyChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((item) => item !== channel)
        : [...prev, channel],
    );
  };

  const getReplyMethodLabel = (): string => {
    const parts: string[] = [];
    if (isChannelSelected('email')) {
      parts.push(t('contact.replyValue.email', { value: email.trim() }));
    }
    if (isChannelSelected('telegram')) {
      parts.push(
        t('contact.replyValue.telegram', {
          value: normalizeTelegramId(telegramId),
        }),
      );
    }
    if (isChannelSelected('instagram')) {
      parts.push(
        t('contact.replyValue.instagram', {
          value: normalizeInstagramId(instagramId),
        }),
      );
    }
    if (isChannelSelected('whatsapp')) {
      const normalizedWa = normalizeWhatsappId(whatsappId);
      const waUsername = normalizeWhatsappUsername(whatsappUsername);
      const whatsappValue = waUsername
        ? `@${waUsername}`
        : normalizedWa
          ? `+${normalizedWa}`
          : '';
      parts.push(
        t('contact.replyValue.whatsapp', {
          value: whatsappValue,
        }),
      );
    }
    return parts.join(t('contact.replyJoin'));
  };

  const validateForm = (): string | null => {
    if (!title.trim() || title.trim().length < 3) {
      return t('contact.validationTitle');
    }
    if (!description.trim() || description.trim().length < 10) {
      return t('contact.validationDescription');
    }
    if (
      imageMode === 'url' &&
      imageUrlInput.trim() &&
      !isValidHttpUrl(imageUrlInput)
    ) {
      return t('contact.validationImageUrl');
    }
    if (!isValidEmail(email)) {
      return t('contact.validationEmail');
    }
    if (mobile.trim() && !isValidIranianMobile(mobile)) {
      return t('contact.validationMobile');
    }
    if (replyChannels.length === 0) {
      return t('contact.validationReplyChannels');
    }
    if (isChannelSelected('telegram') && !isValidTelegramId(telegramId)) {
      return t('contact.validationTelegram');
    }
    if (isChannelSelected('instagram') && !isValidInstagramId(instagramId)) {
      return t('contact.validationInstagram');
    }
    if (isChannelSelected('whatsapp')) {
      if (!whatsappId.trim() && !whatsappUsername.trim()) {
        return t('contact.validationWhatsappTarget');
      }
      if (whatsappId.trim() && !isValidWhatsappId(whatsappId)) {
        return t('contact.validationWhatsapp');
      }
      if (
        whatsappUsername.trim() &&
        !isValidWhatsappUsername(whatsappUsername)
      ) {
        return t('contact.validationWhatsappUsername');
      }
      if (
        whatsappUsername.trim() &&
        whatsappUsernameKey.trim() &&
        !isValidWhatsappUsernameKey(whatsappUsernameKey)
      ) {
        return t('contact.validationWhatsappKey');
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (honeypot.trim()) {
      setSubmittedSummary({
        categoryLabel: activeCategory.label,
        appName: appName.trim(),
        title: title.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        replyMethodLabel: getReplyMethodLabel(),
        imageSummary: t('contact.imageNone'),
      });
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: Record<string, string> = {
        category: `${activeCategory.label} (${activeCategory.id})`,
        title: title.trim(),
        description: description.trim(),
        email: email.trim(),
        reply_method: getReplyMethodLabel(),
        _subject: appName.trim()
          ? `[${activeCategory.label}] [${appName.trim()}] ${title.trim()}`
          : `[${activeCategory.label}] ${title.trim()}`,
        _replyto: email.trim(),
        _gotcha: honeypot,
      };

      if (appName.trim()) {
        payload.app = appName.trim();
      }

      if (mobile.trim()) {
        payload.mobile = mobile.trim();
      }

      if (isChannelSelected('telegram')) {
        payload.telegram_id = normalizeTelegramId(telegramId);
      }

      if (isChannelSelected('instagram')) {
        payload.instagram_id = normalizeInstagramId(instagramId);
      }

      if (isChannelSelected('whatsapp')) {
        if (whatsappId.trim()) {
          payload.whatsapp_id = normalizeWhatsappId(whatsappId);
        }
        if (whatsappUsername.trim()) {
          payload.whatsapp_username =
            normalizeWhatsappUsername(whatsappUsername);
          if (whatsappUsernameKey.trim()) {
            payload.whatsapp_username_key = toLatinDigits(
              whatsappUsernameKey.trim(),
            );
          }
        }
      }

      let imageSummary = t('contact.imageNone');

      if (imageMode === 'url' && imageUrlInput.trim()) {
        payload.image_url = imageUrlInput.trim();
        imageSummary = t('contact.imageLinkSent');
      } else if (imageMode === 'upload' && processedImage) {
        if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET) {
          const uploadedUrl = await uploadToCloudinary(processedImage.file, t);
          payload.image_url = uploadedUrl;
          imageSummary = t('contact.imageUploadedFull');
        } else {
          payload.image_info = `${processedImage.fileName} (${processedImage.width}x${processedImage.height}, ${formatBytes(processedImage.compressedSize)})`;
          payload.image_base64 = processedImage.base64DataUrl;
          imageSummary = t('contact.imageAttached', {
            size: formatBytes(processedImage.compressedSize),
          });
        }
      }

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (response.ok) {
        setSubmittedSummary({
          categoryLabel: activeCategory.label,
          appName: appName.trim(),
          title: title.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          replyMethodLabel: getReplyMethodLabel(),
          imageSummary,
        });
        return;
      }

      const rawErrors: string = Array.isArray(result?.errors)
        ? result.errors
            .map((err: { message?: string }) => err.message || '')
            .join(' | ')
        : result?.error || '';

      setErrorMessage(
        rawErrors
          ? t('contact.errorSendPrefix') + ` ${rawErrors}`
          : t('contact.errorSendGeneric'),
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error && err.message
          ? `${t('contact.errorRequestPrefix')} ${err.message}`
          : t('contact.errorNetwork'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAll = () => {
    setSubmittedSummary(null);
    setAppName('');
    setTitle('');
    setDescription('');
    setImageUrlInput('');
    setErrorMessage(null);
    handleRemoveFile();
  };

  return (
    <HelmetProvider>
      <div
        className="fade-in min-h-screen bg-base-200/40 py-5 px-3.5 sm:py-8 sm:px-6 lg:px-8 text-base-content"
        dir={dir}
        lang={language}
        onPaste={handlePaste}
      >
        <Helmet>
          <title>{t('contact.title')}</title>
          <meta name="description" content={t('contact.metaDescription')} />
          <link
            rel="canonical"
            href={`https://mhkarami97.ir${language === 'en' ? '/en' : ''}/contact/`}
          />
          <link
            rel="alternate"
            hrefLang="fa"
            href="https://mhkarami97.ir/contact/"
          />
          <link
            rel="alternate"
            hrefLang="en"
            href="https://mhkarami97.ir/en/contact/"
          />
          <link
            rel="alternate"
            hrefLang="x-default"
            href="https://mhkarami97.ir/contact/"
          />
          <meta property="og:title" content={t('contact.title')} />
          <meta
            property="og:description"
            content={t('contact.ogDescription')}
          />
          <meta
            property="og:url"
            content={`https://mhkarami97.ir${language === 'en' ? '/en' : ''}/contact/`}
          />
          <meta property="og:type" content="website" />
          <meta
            property="og:locale"
            content={language === 'en' ? 'en_US' : 'fa_IR'}
          />
          <meta
            property="og:locale:alternate"
            content={language === 'en' ? 'fa_IR' : 'en_US'}
          />
        </Helmet>

        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
          {/* Top Navigation Bar */}
          <nav
            aria-label="Breadcrumb"
            className="card bg-base-100/90 backdrop-blur-md shadow-sm border border-base-300 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-row items-center justify-between gap-2"
          >
            <a
              href={localizePath('/')}
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 transition-all duration-200 min-h-[40px]"
            >
              <FaArrowRight
                className={`w-3.5 h-3.5 flex-shrink-0 ${language === 'en' ? 'rotate-180' : ''}`}
              />
              <span>{t('common.backHome')}</span>
            </a>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-base-content/70">
                <span className="hidden sm:inline">{t('common.home')}</span>
                <span className="hidden sm:inline opacity-40">/</span>
                <span className="badge badge-sm badge-outline font-semibold border-primary/40 text-primary">
                  {t('contact.breadcrumb')}
                </span>
              </div>
            </div>
          </nav>

          {/* Main Card */}
          <main className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden rounded-3xl">
            {/* Hero Banner */}
            <header className="bg-gradient-to-l from-primary/15 via-primary/5 to-transparent border-b border-base-300 px-5 py-6 sm:px-8 sm:py-8">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-content shadow-sm">
                  <FaPaperPlane className="w-3 h-3" />
                  {t('contact.badge')}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
                  {t('contact.heroTitle')}
                </h1>
                <p className="text-sm sm:text-base text-base-content/75 leading-relaxed max-w-2xl">
                  {t('contact.heroDescription')}
                </p>
              </div>
            </header>

            {/* Body */}
            <div className="p-5 sm:p-8">
              {submittedSummary ? (
                <section
                  aria-live="polite"
                  className="py-4 sm:py-6 text-center space-y-6"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-success/15 text-success flex items-center justify-center border border-success/30 shadow-inner">
                    <FaCheckCircle className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-base-content">
                      {t('contact.successTitle')}
                    </h2>
                    <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
                      {t('contact.successDescription')}
                    </p>
                  </div>

                  <div className="max-w-lg mx-auto text-start rounded-2xl bg-base-200/50 border border-base-300 p-4 sm:p-5 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/65">
                        {t('contact.summaryCategory')}
                      </span>
                      <span className="font-bold text-base-content">
                        {submittedSummary.categoryLabel}
                      </span>
                    </div>
                    {submittedSummary.appName && (
                      <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                        <span className="text-base-content/65">
                          {t('contact.summaryApp')}
                        </span>
                        <span className="font-semibold text-base-content truncate max-w-[200px] sm:max-w-xs">
                          {submittedSummary.appName}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/65">
                        {t('contact.summaryTitle')}
                      </span>
                      <span className="font-semibold text-base-content truncate max-w-[200px] sm:max-w-xs">
                        {submittedSummary.title}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/65">
                        {t('contact.summaryReply')}
                      </span>
                      <span
                        className="font-semibold text-primary text-left truncate max-w-[200px] sm:max-w-xs"
                        dir="ltr"
                      >
                        {submittedSummary.replyMethodLabel}
                      </span>
                    </div>
                    {submittedSummary.mobile && (
                      <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                        <span className="text-base-content/65">
                          {t('contact.summaryMobile')}
                        </span>
                        <span
                          className="font-semibold text-base-content"
                          dir="ltr"
                        >
                          {submittedSummary.mobile}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base-content/65">
                        {t('contact.summaryImage')}
                      </span>
                      <span className="font-medium">
                        {submittedSummary.imageSummary}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="btn btn-primary rounded-2xl w-full sm:w-auto px-6 min-h-[48px]"
                    >
                      {t('contact.sendAnother')}
                    </button>
                    <a
                      href={localizePath('/')}
                      onClick={(e) => {
                        if (onNavigateHome) {
                          e.preventDefault();
                          onNavigateHome();
                        }
                      }}
                      className="btn btn-ghost bg-base-200/60 border border-base-300 rounded-2xl w-full sm:w-auto px-6 min-h-[48px]"
                    >
                      {t('contact.backHome')}
                    </a>
                  </div>
                </section>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Honeypot anti-spam field */}
                  <input
                    type="text"
                    name="_gotcha"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  {/* 1. Category Selector */}
                  <div className="space-y-2.5">
                    <label className="block text-sm sm:text-base font-bold text-base-content">
                      {t('contact.categoryLabel')}{' '}
                      <span className="text-error">*</span>
                    </label>
                    <div
                      role="radiogroup"
                      aria-label={t('contact.categoryAria')}
                      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
                    >
                      {categories.map((item, idx) => {
                        const isSelected = category === item.id;
                        const spanLastOnMobile =
                          idx === categories.length - 1
                            ? 'col-span-2 sm:col-span-1'
                            : '';

                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setCategory(item.id)}
                            className={`flex items-center justify-center sm:flex-col gap-2 px-3 py-3 rounded-2xl border text-xs sm:text-sm font-semibold transition-all duration-200 min-h-[52px] sm:min-h-[76px] text-center cursor-pointer ${spanLastOnMobile} ${
                              isSelected
                                ? 'bg-primary text-primary-content border-primary shadow-md scale-[1.01]'
                                : 'bg-base-200/60 hover:bg-base-200 text-base-content/85 border-base-content/15'
                            }`}
                          >
                            <span
                              className={
                                isSelected
                                  ? 'text-primary-content'
                                  : 'text-primary'
                              }
                            >
                              {item.icon}
                            </span>
                            <span className="leading-snug">
                              {item.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Related App (optional) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-app"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        {t('contact.appLabel')}{' '}
                        <span className="text-xs font-normal text-base-content/65">
                          {t('contact.optional')}
                        </span>
                      </label>
                      {appName && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppName('');
                            setIsAppListOpen(false);
                            setHighlightedAppIndex(-1);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-base-content/60 hover:text-error transition-colors"
                        >
                          <FaTimes className="w-3 h-3" />
                          <span>{t('contact.appClear')}</span>
                        </button>
                      )}
                    </div>

                    <div
                      ref={appPickerRef}
                      className="relative"
                      onBlur={(e) => {
                        if (
                          !e.currentTarget.contains(
                            e.relatedTarget as Node | null,
                          )
                        ) {
                          setIsAppListOpen(false);
                          setHighlightedAppIndex(-1);
                        }
                      }}
                    >
                      <input
                        id="contact-app"
                        name="app"
                        type="text"
                        autoComplete="off"
                        role="combobox"
                        aria-expanded={isAppListOpen}
                        aria-controls="contact-app-list"
                        aria-autocomplete="list"
                        value={appName}
                        onChange={(e) => {
                          setAppName(e.target.value);
                          setIsAppListOpen(true);
                          setHighlightedAppIndex(-1);
                        }}
                        onFocus={() => setIsAppListOpen(true)}
                        onKeyDown={handleAppKeyDown}
                        placeholder={t('contact.appPlaceholder')}
                        className="input input-bordered w-full rounded-2xl bg-base-200/50 focus:bg-base-200 border-base-content/20 focus:border-primary text-base min-h-[48px] pl-4 pr-11"
                      />
                      <FaSearch className="w-4 h-4 text-base-content/45 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />

                      {isAppListOpen && (
                        <ul
                          id="contact-app-list"
                          role="listbox"
                          className="absolute z-30 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-base-300 bg-base-100 shadow-xl p-1.5 space-y-0.5"
                        >
                          {filteredApps.length > 0 ? (
                            filteredApps.map((name, idx) => {
                              const isHighlighted = idx === highlightedAppIndex;
                              const isSelected = name === appName;
                              return (
                                <li
                                  key={name}
                                  role="option"
                                  aria-selected={isSelected}
                                >
                                  <button
                                    type="button"
                                    tabIndex={-1}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onMouseEnter={() =>
                                      setHighlightedAppIndex(idx)
                                    }
                                    onClick={() => selectApp(name)}
                                    className={`w-full text-start px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                      isHighlighted
                                        ? 'bg-primary/10 text-primary'
                                        : isSelected
                                          ? 'bg-primary text-primary-content'
                                          : 'text-base-content/85 hover:bg-base-200'
                                    }`}
                                  >
                                    {name}
                                  </button>
                                </li>
                              );
                            })
                          ) : (
                            <li className="px-3 py-2 text-xs text-base-content/65">
                              {t('contact.appEmpty')}
                            </li>
                          )}
                        </ul>
                      )}
                    </div>

                    <p className="text-xs text-base-content/65">
                      {t('contact.appHint')}
                    </p>
                  </div>

                  {/* 2. Title */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-title"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        {t('contact.titleLabel')}{' '}
                        <span className="text-error">*</span>
                      </label>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${activeCategory.badgeClass}`}
                      >
                        {activeCategory.label}
                      </span>
                    </div>
                    <input
                      id="contact-title"
                      name="title"
                      type="text"
                      required
                      maxLength={140}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={activeCategory.titlePlaceholder}
                      className="input input-bordered w-full rounded-2xl bg-base-200/50 focus:bg-base-200 border-base-content/20 focus:border-primary text-base min-h-[48px] px-4"
                    />
                  </div>

                  {/* 3. Description */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-description"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        {t('contact.descriptionLabel')}{' '}
                        <span className="text-error">*</span>
                      </label>
                      <span className="text-xs text-base-content/65 font-mono">
                        {t('contact.chars', {
                          count: description.trim().length,
                        })}
                      </span>
                    </div>
                    <textarea
                      id="contact-description"
                      name="description"
                      required
                      rows={5}
                      maxLength={4000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={activeCategory.descriptionHint}
                      className="textarea textarea-bordered w-full rounded-2xl bg-base-200/50 focus:bg-base-200 border-base-content/20 focus:border-primary text-base leading-relaxed p-4 min-h-[140px]"
                    />
                  </div>

                  {/* 4. Image Section (Auto-Compressed Base64 Upload OR Direct Image Link) */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="block text-sm sm:text-base font-bold text-base-content">
                        {t('contact.imageLabel')}{' '}
                        <span className="text-xs font-normal text-base-content/65">
                          {t('contact.optional')}
                        </span>
                      </label>

                      <div className="inline-flex rounded-xl bg-base-200/60 border border-base-content/15 p-1 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setImageMode('upload')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[34px] ${
                            imageMode === 'upload'
                              ? 'bg-primary text-primary-content shadow-sm'
                              : 'text-base-content/75 hover:text-base-content'
                          }`}
                        >
                          <FaImage className="w-3.5 h-3.5" />
                          <span>{t('contact.uploadFile')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageMode('url')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[34px] ${
                            imageMode === 'url'
                              ? 'bg-primary text-primary-content shadow-sm'
                              : 'text-base-content/75 hover:text-base-content'
                          }`}
                        >
                          <FaLink className="w-3.5 h-3.5" />
                          <span>{t('contact.imageLink')}</span>
                        </button>
                      </div>
                    </div>

                    {imageMode === 'upload' ? (
                      <>
                        <input
                          ref={fileInputRef}
                          id="contact-image"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) =>
                            void handleSelectFile(e.target.files?.[0] || null)
                          }
                          className="hidden"
                        />

                        {isProcessingImage ? (
                          <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-base-200/50 p-6 flex flex-col items-center justify-center gap-2 min-h-[124px]">
                            <FaSpinner className="w-6 h-6 text-primary animate-spin" />
                            <p className="text-sm font-semibold text-base-content">
                              {t('contact.processing')}
                            </p>
                          </div>
                        ) : !processedImage ? (
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => fileInputRef.current?.click()}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                fileInputRef.current?.click();
                              }
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDragging(false);
                              void handleSelectFile(
                                e.dataTransfer.files?.[0] || null,
                              );
                            }}
                            className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center gap-2.5 min-h-[124px] ${
                              isDragging
                                ? 'border-primary bg-primary/10 scale-[1.01]'
                                : 'border-base-content/20 bg-base-200/60 hover:border-primary/60 hover:bg-base-200/80'
                            }`}
                          >
                            <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                              <FaCloudUploadAlt className="w-6 h-6" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-sm font-semibold text-base-content">
                                {t('contact.dropHint')}
                              </p>
                              <p className="text-xs text-base-content/65">
                                {t('contact.dropSub')}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-base-content/15 bg-base-200/50 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
                            <div className="w-full sm:w-28 h-40 sm:h-24 rounded-xl overflow-hidden bg-base-200 border border-base-300 flex-shrink-0">
                              <img
                                src={processedImage.base64DataUrl}
                                alt={t('contact.imagePreviewAlt')}
                                className="w-full h-full object-contain sm:object-cover"
                              />
                            </div>
                            <div className="flex-grow min-w-0 w-full text-center sm:text-start space-y-1">
                              <div className="flex items-center justify-center sm:justify-start gap-2">
                                <FaImage className="w-4 h-4 text-primary flex-shrink-0" />
                                <span
                                  className="font-semibold text-sm text-base-content truncate"
                                  dir="ltr"
                                >
                                  {processedImage.fileName}
                                </span>
                              </div>
                              <p className="text-xs text-base-content/70 font-mono">
                                {processedImage.width}×{processedImage.height} •{' '}
                                {formatBytes(processedImage.originalSize)} ←{' '}
                                <span className="text-success font-bold">
                                  {formatBytes(processedImage.compressedSize)}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="btn btn-sm btn-ghost bg-base-100 border border-base-300 rounded-xl min-h-[40px] flex-1 sm:flex-initial"
                              >
                                {t('contact.changeImage')}
                              </button>
                              <button
                                type="button"
                                onClick={handleRemoveFile}
                                className="btn btn-sm btn-error btn-outline rounded-xl min-h-[40px] gap-1.5 flex-1 sm:flex-initial"
                              >
                                <FaTrashAlt className="w-3.5 h-3.5" />
                                <span>{t('contact.remove')}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="rounded-2xl border border-base-content/15 bg-base-200/50 p-4 space-y-2.5">
                        <div className="relative">
                          <input
                            id="contact-image-url"
                            type="url"
                            dir="ltr"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            placeholder="https://example.com/screenshot.png"
                            className="input input-bordered w-full rounded-2xl bg-base-200/50 border-base-content/20 focus:border-primary text-base text-left min-h-[48px] pl-4 pr-11"
                          />
                          <FaLink className="w-4 h-4 text-base-content/45 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-xs text-base-content/65">
                          {t('contact.imageUrlHint')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 5. Contact details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                    {/* Email */}
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        {t('contact.emailLabel')}{' '}
                        <span className="text-error">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          required
                          dir="ltr"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="input input-bordered w-full rounded-2xl bg-base-200/50 focus:bg-base-200 border-base-content/20 focus:border-primary text-base text-left min-h-[48px] pl-4 pr-11"
                        />
                        <FaEnvelope className="w-4 h-4 text-base-content/45 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      <p className="text-xs text-base-content/65">
                        {t('contact.emailHint')}
                      </p>
                    </div>

                    {/* Mobile number (optional) */}
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-mobile"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        {t('contact.mobileLabel')}{' '}
                        <span className="text-xs font-normal text-base-content/65">
                          {t('contact.optional')}
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          id="contact-mobile"
                          name="mobile"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          dir="ltr"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="09xxxxxxxxx"
                          className="input input-bordered w-full rounded-2xl bg-base-200/50 focus:bg-base-200 border-base-content/20 focus:border-primary text-base text-left min-h-[48px] pl-4 pr-11"
                        />
                        <FaMobileAlt className="w-4 h-4 text-base-content/45 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      <p className="text-xs text-base-content/65">
                        {t('contact.mobileHint')}
                      </p>
                    </div>
                  </div>

                  {/* 6. Reply channels */}
                  <div className="space-y-2">
                    <label className="block text-sm sm:text-base font-bold text-base-content">
                      {t('contact.replyLabel')}{' '}
                      <span className="text-error">*</span>
                    </label>
                    <div
                      role="group"
                      aria-label={t('contact.replyAria')}
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    >
                      {[
                        {
                          id: 'email' as ReplyChannel,
                          label: t('contact.reply.email'),
                          icon: <FaEnvelope className="w-3.5 h-3.5" />,
                        },
                        {
                          id: 'telegram' as ReplyChannel,
                          label: t('contact.reply.telegram'),
                          icon: <FaTelegram className="w-4 h-4" />,
                        },
                        {
                          id: 'instagram' as ReplyChannel,
                          label: t('contact.reply.instagram'),
                          icon: <FaInstagram className="w-4 h-4" />,
                        },
                        {
                          id: 'whatsapp' as ReplyChannel,
                          label: t('contact.reply.whatsapp'),
                          icon: <FaWhatsapp className="w-4 h-4" />,
                        },
                      ].map((option) => {
                        const active = isChannelSelected(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="checkbox"
                            aria-checked={active}
                            onClick={() => toggleReplyChannel(option.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2.5 text-xs sm:text-sm font-semibold min-h-[48px] transition-all cursor-pointer ${
                              active
                                ? 'bg-primary text-primary-content border-primary shadow-sm'
                                : 'bg-base-200/60 hover:bg-base-200 text-base-content/85 border-base-content/15'
                            }`}
                          >
                            {option.icon}
                            <span>{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-base-content/65">
                      {t('contact.replyHint')}
                    </p>
                  </div>

                  {/* 7. Channel details */}
                  <div className="space-y-4">
                    {isChannelSelected('telegram') && (
                      <div className="rounded-2xl bg-sky-500/10 border border-sky-500/30 p-4 sm:p-5 space-y-2">
                        <label
                          htmlFor="contact-telegram"
                          className="block text-sm sm:text-base font-bold text-base-content"
                        >
                          {t('contact.telegramLabel')}{' '}
                          <span className="text-error">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="contact-telegram"
                            name="telegram_id"
                            type="text"
                            required
                            dir="ltr"
                            value={telegramId}
                            onChange={(e) => setTelegramId(e.target.value)}
                            placeholder="@username"
                            className="input input-bordered w-full rounded-2xl bg-base-200/50 border-sky-500/30 focus:border-sky-500 text-base text-left min-h-[48px] pl-4 pr-11"
                          />
                          <FaTelegram className="w-5 h-5 text-sky-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-xs text-base-content/70">
                          {t('contact.telegramHintPrefix')}{' '}
                          <code className="font-mono bg-base-200/70 px-1.5 py-0.5 rounded">
                            @
                          </code>{' '}
                          {t('contact.telegramHintMiddle')}{' '}
                          <code className="font-mono bg-base-200/70 px-1.5 py-0.5 rounded">
                            t.me/username
                          </code>{' '}
                          {t('contact.telegramHintSuffix')}
                        </p>
                      </div>
                    )}

                    {isChannelSelected('instagram') && (
                      <div className="rounded-2xl bg-pink-500/10 border border-pink-500/30 p-4 sm:p-5 space-y-2">
                        <label
                          htmlFor="contact-instagram"
                          className="block text-sm sm:text-base font-bold text-base-content"
                        >
                          {t('contact.instagramLabel')}{' '}
                          <span className="text-error">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="contact-instagram"
                            name="instagram_id"
                            type="text"
                            required
                            dir="ltr"
                            value={instagramId}
                            onChange={(e) => setInstagramId(e.target.value)}
                            placeholder="@username"
                            className="input input-bordered w-full rounded-2xl bg-base-200/50 border-pink-500/30 focus:border-pink-500 text-base text-left min-h-[48px] pl-4 pr-11"
                          />
                          <FaInstagram className="w-5 h-5 text-pink-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-xs text-base-content/70">
                          {t('contact.instagramHint')}
                        </p>
                      </div>
                    )}

                    {isChannelSelected('whatsapp') && (
                      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 sm:p-5 space-y-3">
                        <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-base-content">
                          <FaWhatsapp className="w-5 h-5 text-emerald-600" />
                          {t('contact.whatsappBlockTitle')}{' '}
                          <span className="text-error">*</span>
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="contact-whatsapp-phone"
                              className="block text-xs sm:text-sm font-semibold text-base-content/80"
                            >
                              {t('contact.whatsappPhoneLabel')}
                            </label>
                            <input
                              id="contact-whatsapp-phone"
                              name="whatsapp_id"
                              type="tel"
                              inputMode="tel"
                              dir="ltr"
                              value={whatsappId}
                              onChange={(e) => setWhatsappId(e.target.value)}
                              placeholder="+98 912 123 4567"
                              className="input input-bordered w-full rounded-2xl bg-base-200/50 border-emerald-500/30 focus:border-emerald-500 text-base text-left min-h-[48px] px-4"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="contact-whatsapp-username"
                              className="block text-xs sm:text-sm font-semibold text-base-content/80"
                            >
                              {t('contact.whatsappUsernameLabel')}
                            </label>
                            <input
                              id="contact-whatsapp-username"
                              name="whatsapp_username"
                              type="text"
                              autoComplete="off"
                              dir="ltr"
                              value={whatsappUsername}
                              onChange={(e) =>
                                setWhatsappUsername(e.target.value)
                              }
                              placeholder="username"
                              className="input input-bordered w-full rounded-2xl bg-base-200/50 border-emerald-500/30 focus:border-emerald-500 text-base text-left min-h-[48px] px-4"
                            />
                          </div>
                        </div>

                        {whatsappUsername.trim() && (
                          <div className="space-y-1.5">
                            <label
                              htmlFor="contact-whatsapp-key"
                              className="block text-xs sm:text-sm font-semibold text-base-content/80"
                            >
                              {t('contact.whatsappUsernameKeyLabel')}
                            </label>
                            <input
                              id="contact-whatsapp-key"
                              name="whatsapp_username_key"
                              type="text"
                              autoComplete="off"
                              dir="ltr"
                              maxLength={6}
                              value={whatsappUsernameKey}
                              onChange={(e) =>
                                setWhatsappUsernameKey(e.target.value)
                              }
                              placeholder="123456"
                              className="input input-bordered w-full max-w-[220px] rounded-2xl bg-base-200/50 border-emerald-500/30 focus:border-emerald-500 text-base text-left min-h-[48px] px-4"
                            />
                            <p className="text-xs text-base-content/70">
                              {t('contact.whatsappUsernameKeyHint')}
                            </p>
                          </div>
                        )}

                        <p className="text-xs text-base-content/70">
                          {t('contact.whatsappHint')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Error Alert */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-error/10 border border-error/30 p-4 text-sm text-error flex items-start gap-2.5"
                    >
                      <FaExclamationTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <p className="leading-relaxed font-medium">
                        {errorMessage}
                      </p>
                    </div>
                  )}

                  {/* Submit Footer */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-base-300/70">
                    <div className="flex items-center gap-2 text-xs text-base-content/70">
                      <FaInfoCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>
                        {t('contact.requiredNote')} (
                        <span className="text-error">*</span>){' '}
                        {t('contact.requiredNoteSuffix')}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || isProcessingImage}
                      className="btn btn-primary rounded-2xl w-full sm:w-auto px-8 min-h-[52px] text-sm sm:text-base font-bold shadow-lg shadow-primary/25 gap-2.5"
                    >
                      {isSubmitting ? (
                        <>
                          <FaSpinner className="w-4 h-4 animate-spin" />
                          <span>{t('contact.submitting')}</span>
                        </>
                      ) : (
                        <>
                          <FaPaperPlane className="w-4 h-4" />
                          <span>{t('contact.submit')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </main>

          {footer && theme && onToggleTheme ? (
            <footer className="border-t border-base-content/10 px-3 py-4 text-base-content sm:px-4 lg:px-10 lg:py-5">
              <Footer
                content={footer}
                loading={false}
                theme={theme}
                onToggleTheme={onToggleTheme}
              />
            </footer>
          ) : (
            <footer className="text-center text-xs text-base-content/65 pb-6 space-y-3 flex flex-col items-center">
              <p>
                {language === 'en'
                  ? 'Designed and developed by'
                  : 'طراحی و توسعه توسط'}{' '}
                <a
                  href={localizePath('/')}
                  onClick={(e) => {
                    if (onNavigateHome) {
                      e.preventDefault();
                      onNavigateHome();
                    }
                  }}
                  className="text-primary hover:underline font-bold"
                >
                  {language === 'en'
                    ? 'Mohammad Hossein Karami'
                    : 'محمد حسین کرمی'}
                </a>
              </p>
              <LanguageSwitcher />
            </footer>
          )}
        </div>
      </div>
    </HelmetProvider>
  );
};

export default ContactPage;
