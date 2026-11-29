import React, { useEffect, useRef, useState } from 'react';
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
  FaLightbulb,
  FaPaperPlane,
  FaQuestionCircle,
  FaSpinner,
  FaTelegram,
  FaTrashAlt,
} from 'react-icons/fa';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xvkanyvw';
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

type CategoryId = 'bug' | 'feature' | 'collaboration' | 'question' | 'other';
type ReplyMethod = 'email' | 'telegram' | 'both';

interface CategoryOption {
  id: CategoryId;
  label: string;
  shortLabel: string;
  titlePlaceholder: string;
  descriptionHint: string;
  badgeClass: string;
  icon: React.ReactNode;
}

const CATEGORIES: CategoryOption[] = [
  {
    id: 'bug',
    label: 'گزارش مشکل / باگ',
    shortLabel: 'گزارش مشکل',
    titlePlaceholder: 'مثلاً: خطا در بارگذاری صفحه یا دکمه دانلود',
    descriptionHint:
      'لطفاً توضیح دهید دقیقاً چه کاری انجام دادید، چه خطایی دیدید و در چه دستگاه یا مرورگری بودید.',
    badgeClass: 'text-error bg-error/10 border-error/25',
    icon: <FaBug className="w-4 h-4" />,
  },
  {
    id: 'feature',
    label: 'پیشنهاد ویژگی جدید',
    shortLabel: 'فیچر جدید',
    titlePlaceholder: 'مثلاً: افزودن قابلیت خروجی PDF یا حالت جدید',
    descriptionHint:
      'ایده یا قابلیت جدیدی که مد نظرتان است و اینکه چه مشکلی را برایتان حل می‌کند توضیح دهید.',
    badgeClass: 'text-amber-600 bg-amber-500/10 border-amber-500/25',
    icon: <FaLightbulb className="w-4 h-4" />,
  },
  {
    id: 'collaboration',
    label: 'درخواست همکاری',
    shortLabel: 'همکاری',
    titlePlaceholder: 'مثلاً: همکاری در توسعه پروژه وب یا اپلیکیشن',
    descriptionHint:
      'درباره موضوع پروژه، نوع همکاری، زمان‌بندی یا لینک‌های مرتبط توضیح دهید.',
    badgeClass: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/25',
    icon: <FaHandshake className="w-4 h-4" />,
  },
  {
    id: 'question',
    label: 'سوال و راهنمایی',
    shortLabel: 'سوال',
    titlePlaceholder: 'مثلاً: سوال درباره نحوه استفاده از یکی از ابزارها',
    descriptionHint:
      'سوال خود را با جزئیات بنویسید تا سریع‌تر و دقیق‌تر راهنمایی‌تان کنم.',
    badgeClass: 'text-sky-600 bg-sky-500/10 border-sky-500/25',
    icon: <FaQuestionCircle className="w-4 h-4" />,
  },
  {
    id: 'other',
    label: 'سایر موارد',
    shortLabel: 'سایر',
    titlePlaceholder: 'عنوان پیام خود را بنویسید...',
    descriptionHint: 'هر پیام، نظر یا پیشنهادی دارید با جزئیات بنویسید.',
    badgeClass: 'text-primary bg-primary/10 border-primary/25',
    icon: <FaCommentDots className="w-4 h-4" />,
  },
];

interface ContactPageProps {
  onNavigateHome?: () => void;
  ownerEmail?: string;
  ownerTelegram?: string;
}

interface SubmittedSummary {
  categoryLabel: string;
  title: string;
  email: string;
  replyMethodLabel: string;
  hasImage: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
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

const ContactPage: React.FC<ContactPageProps> = ({
  onNavigateHome,
  ownerEmail = 'mhkarami97@gmail.com',
  ownerTelegram = 'mhkarami_97',
}) => {
  const [category, setCategory] = useState<CategoryId>('bug');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [replyMethod, setReplyMethod] = useState<ReplyMethod>('email');
  const [telegramId, setTelegramId] = useState<string>('');
  const [honeypot, setHoneypot] = useState<string>('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAttachmentBlockedError, setIsAttachmentBlockedError] =
    useState<boolean>(false);
  const [submittedSummary, setSubmittedSummary] =
    useState<SubmittedSummary | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', 'procyon');
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qCategory = params.get('category') as CategoryId | null;
      const qTitle = params.get('title');
      if (
        qCategory &&
        CATEGORIES.some((catOption) => catOption.id === qCategory)
      ) {
        setCategory(qCategory);
      }
      if (qTitle) {
        setTitle(qTitle);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const activeCategory =
    CATEGORIES.find((item) => item.id === category) || CATEGORIES[0];

  const handleSelectFile = (file: File | null | undefined) => {
    setErrorMessage(null);
    setIsAttachmentBlockedError(false);

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage(
        'لطفاً فقط فایل تصویر (PNG، JPG، WebP یا GIF) انتخاب کنید.',
      );
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrorMessage(
        `حجم تصویر (${formatBytes(file.size)}) بیشتر از حد مجاز 10 مگابایت است.`,
      );
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsAttachmentBlockedError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
          handleSelectFile(pastedFile);
          break;
        }
      }
    }
  };

  const getReplyMethodLabel = (): string => {
    const normalizedTg = normalizeTelegramId(telegramId);
    if (replyMethod === 'email') return `ایمیل (${email.trim()})`;
    if (replyMethod === 'telegram') return `تلگرام (${normalizedTg})`;
    return `ایمیل (${email.trim()}) و تلگرام (${normalizedTg})`;
  };

  const validateForm = (): string | null => {
    if (!title.trim() || title.trim().length < 3) {
      return 'لطفاً یک عنوان کوتاه و واضح (حداقل ۳ کاراکتر) وارد کنید.';
    }
    if (!description.trim() || description.trim().length < 10) {
      return 'لطفاً توضیحات را با جزئیات بیشتر (حداقل ۱۰ کاراکتر) بنویسید.';
    }
    if (!isValidEmail(email)) {
      return 'لطفاً یک آدرس ایمیل معتبر وارد کنید.';
    }
    if (
      (replyMethod === 'telegram' || replyMethod === 'both') &&
      !isValidTelegramId(telegramId)
    ) {
      return 'لطفاً شناسه تلگرام معتبر وارد کنید (مثلاً @username با حداقل ۵ کاراکتر).';
    }
    return null;
  };

  const submitForm = async (includeAttachment: boolean) => {
    setErrorMessage(null);
    setIsAttachmentBlockedError(false);

    if (honeypot.trim()) {
      // Silently succeed for bots filling the honeypot
      setSubmittedSummary({
        categoryLabel: activeCategory.label,
        title: title.trim(),
        email: email.trim(),
        replyMethodLabel: getReplyMethodLabel(),
        hasImage: false,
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
      const formData = new FormData();
      formData.append(
        'category',
        `${activeCategory.label} (${activeCategory.id})`,
      );
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('email', email.trim());
      formData.append('reply_method', getReplyMethodLabel());
      if (replyMethod === 'telegram' || replyMethod === 'both') {
        formData.append('telegram_id', normalizeTelegramId(telegramId));
      }
      formData.append('_subject', `[${activeCategory.label}] ${title.trim()}`);
      formData.append('_replyto', email.trim());
      formData.append('_gotcha', honeypot);

      const willAttach = includeAttachment && Boolean(selectedFile);
      if (willAttach && selectedFile) {
        formData.append('attachment', selectedFile, selectedFile.name);
      }

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      const result = await response.json().catch(() => null);

      if (response.ok) {
        setSubmittedSummary({
          categoryLabel: activeCategory.label,
          title: title.trim(),
          email: email.trim(),
          replyMethodLabel: getReplyMethodLabel(),
          hasImage: willAttach,
        });
        return;
      }

      const rawErrors: string = Array.isArray(result?.errors)
        ? result.errors
            .map((err: { message?: string }) => err.message || '')
            .join(' | ')
        : result?.error || '';

      const lowerErr = rawErrors.toLowerCase();
      if (
        willAttach &&
        (lowerErr.includes('file') ||
          lowerErr.includes('upload') ||
          lowerErr.includes('attachment') ||
          lowerErr.includes('plan') ||
          lowerErr.includes('upgrade') ||
          response.status === 402 ||
          response.status === 403)
      ) {
        setIsAttachmentBlockedError(true);
        setErrorMessage(
          'سرویس Formspree در پلن رایگان اجازه ارسال فایل پیوست را نمی‌دهد. می‌توانید همین حالا پیام را بدون تصویر ارسال کنید یا لینک تصویر را در توضیحات قرار دهید.',
        );
      } else if (rawErrors) {
        setErrorMessage(`ارسال ناموفق بود: ${rawErrors}`);
      } else {
        setErrorMessage(
          'متأسفانه در ارسال پیام خطایی رخ داد. لطفاً دوباره تلاش کنید.',
        );
      }
    } catch {
      setErrorMessage(
        'خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitForm(true);
  };

  const handleResetAll = () => {
    setSubmittedSummary(null);
    setTitle('');
    setDescription('');
    setErrorMessage(null);
    setIsAttachmentBlockedError(false);
    handleRemoveFile();
  };

  return (
    <HelmetProvider>
      <div
        className="fade-in min-h-screen bg-base-200/40 py-5 px-3.5 sm:py-8 sm:px-6 lg:px-8 text-base-content rtl"
        dir="rtl"
        onPaste={handlePaste}
      >
        <Helmet>
          <title>تماس با من و گزارش مشکل | محمد حسین کرمی</title>
          <meta
            name="description"
            content="فرم تماس، گزارش باگ، پیشنهاد ویژگی جدید و درخواست همکاری با محمد حسین کرمی."
          />
          <link rel="canonical" href="https://mhkarami97.ir/contact" />
          <meta
            property="og:title"
            content="تماس با من و گزارش مشکل | محمد حسین کرمی"
          />
          <meta
            property="og:description"
            content="گزارش خطا، پیشنهاد قابلیت جدید یا ارسال درخواست همکاری به صورت مستقیم."
          />
          <meta property="og:url" content="https://mhkarami97.ir/contact" />
          <meta property="og:type" content="website" />
        </Helmet>

        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
          {/* Top Navigation Bar */}
          <nav
            aria-label="Breadcrumb"
            className="card bg-base-100/90 backdrop-blur-md shadow-sm border border-base-300 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-row items-center justify-between gap-2"
          >
            <a
              href="/"
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 transition-all duration-200 min-h-[40px]"
            >
              <FaArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
              <span>بازگشت به صفحه اصلی</span>
            </a>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-base-content/70">
              <span className="hidden sm:inline">خانه</span>
              <span className="hidden sm:inline opacity-40">/</span>
              <span className="badge badge-sm badge-outline font-semibold border-primary/40 text-primary">
                تماس و پشتیبانی
              </span>
            </div>
          </nav>

          {/* Main Card */}
          <main className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden rounded-3xl">
            {/* Hero Banner */}
            <header className="bg-gradient-to-l from-primary/15 via-primary/5 to-transparent border-b border-base-300 px-5 py-6 sm:px-8 sm:py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-content shadow-sm">
                    <FaPaperPlane className="w-3 h-3" />
                    ارسال مستقیم به ایمیل
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
                    تماس با من و ثبت بازخورد
                  </h1>
                  <p className="text-sm sm:text-base text-base-content/75 leading-relaxed max-w-2xl">
                    اگر مشکلی در یکی از پروژه‌ها دیده‌اید، ایده‌ای برای قابلیت
                    جدید دارید، یا قصد همکاری دارید، جزئیات را اینجا بفرستید تا
                    از طریق ایمیل یا تلگرام به شما پاسخ دهم.
                  </p>
                </div>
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
                      پیام شما با موفقیت ارسال شد!
                    </h2>
                    <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
                      ممنون از وقتی که گذاشتید. پیام شما دریافت شد و نتیجه از
                      طریق روش انتخابی به شما اعلام خواهد شد.
                    </p>
                  </div>

                  <div className="max-w-lg mx-auto text-right rounded-2xl bg-base-200/60 border border-base-300 p-4 sm:p-5 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/60">دسته‌بندی:</span>
                      <span className="font-bold text-base-content">
                        {submittedSummary.categoryLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/60">عنوان:</span>
                      <span className="font-semibold text-base-content truncate max-w-[220px] sm:max-w-xs">
                        {submittedSummary.title}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-base-300/70 pb-2">
                      <span className="text-base-content/60">
                        روش اعلام نتیجه:
                      </span>
                      <span
                        className="font-semibold text-primary text-left"
                        dir="ltr"
                      >
                        {submittedSummary.replyMethodLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base-content/60">تصویر پیوست:</span>
                      <span className="font-medium">
                        {submittedSummary.hasImage ? 'ارسال شد' : 'نداشت'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="btn btn-primary rounded-2xl w-full sm:w-auto px-6 min-h-[48px]"
                    >
                      ارسال پیام دیگر
                    </button>
                    <a
                      href="/"
                      onClick={(e) => {
                        if (onNavigateHome) {
                          e.preventDefault();
                          onNavigateHome();
                        }
                      }}
                      className="btn btn-ghost border border-base-300 rounded-2xl w-full sm:w-auto px-6 min-h-[48px]"
                    >
                      بازگشت به خانه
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
                      ۱. دسته‌بندی موضوع <span className="text-error">*</span>
                    </label>
                    <div
                      role="radiogroup"
                      aria-label="دسته‌بندی موضوع"
                      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
                    >
                      {CATEGORIES.map((item, idx) => {
                        const isSelected = category === item.id;
                        const spanLastOnMobile =
                          idx === CATEGORIES.length - 1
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
                                : 'bg-base-200/50 hover:bg-base-200 text-base-content/80 border-base-300'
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

                  {/* 2. Title */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-title"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        ۲. عنوان <span className="text-error">*</span>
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
                      className="input input-bordered w-full rounded-2xl bg-base-200/40 focus:bg-base-100 focus:border-primary text-base min-h-[48px] px-4"
                    />
                  </div>

                  {/* 3. Description */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-description"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        ۳. توضیحات کامل <span className="text-error">*</span>
                      </label>
                      <span className="text-xs text-base-content/55 font-mono">
                        {description.trim().length} کاراکتر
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
                      className="textarea textarea-bordered w-full rounded-2xl bg-base-200/40 focus:bg-base-100 focus:border-primary text-base leading-relaxed p-4 min-h-[140px]"
                    />
                  </div>

                  {/* 4. Image Attachment */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="contact-image"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        ۴. تصویر یا اسکرین‌شات{' '}
                        <span className="text-xs font-normal text-base-content/60">
                          (اختیاری)
                        </span>
                      </label>
                      <span className="text-xs text-base-content/60">
                        حداکثر ۱۰ مگابایت • امکان Paste با Ctrl+V
                      </span>
                    </div>

                    <input
                      ref={fileInputRef}
                      id="contact-image"
                      name="attachment"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) =>
                        handleSelectFile(e.target.files?.[0] || null)
                      }
                      className="hidden"
                    />

                    {!selectedFile ? (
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
                          handleSelectFile(e.dataTransfer.files?.[0] || null);
                        }}
                        className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center gap-2.5 min-h-[124px] ${
                          isDragging
                            ? 'border-primary bg-primary/10 scale-[1.01]'
                            : 'border-base-300 bg-base-200/35 hover:border-primary/60 hover:bg-base-200/60'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                          <FaCloudUploadAlt className="w-6 h-6" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-base-content">
                            برای انتخاب عکس ضربه بزنید یا تصویر را اینجا رها
                            کنید
                          </p>
                          <p className="text-xs text-base-content/60">
                            فرمت‌های مجاز: PNG, JPG, WebP, GIF
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-base-300 bg-base-200/45 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
                        {previewUrl && (
                          <div className="w-full sm:w-28 h-40 sm:h-24 rounded-xl overflow-hidden bg-base-300/50 border border-base-300 flex-shrink-0">
                            <img
                              src={previewUrl}
                              alt="پیش‌نمایش تصویر پیوست"
                              className="w-full h-full object-contain sm:object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-grow min-w-0 w-full text-center sm:text-right space-y-1">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <FaImage className="w-4 h-4 text-primary flex-shrink-0" />
                            <span
                              className="font-semibold text-sm text-base-content truncate"
                              dir="ltr"
                            >
                              {selectedFile.name}
                            </span>
                          </div>
                          <p className="text-xs text-base-content/65 font-mono">
                            حجم: {formatBytes(selectedFile.size)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="btn btn-sm btn-ghost border border-base-300 rounded-xl min-h-[40px] flex-1 sm:flex-initial"
                          >
                            تغییر عکس
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="btn btn-sm btn-error btn-outline rounded-xl min-h-[40px] gap-1.5 flex-1 sm:flex-initial"
                          >
                            <FaTrashAlt className="w-3.5 h-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. Email & 6. Reply Method */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                    {/* Email */}
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        ۵. ایمیل شما <span className="text-error">*</span>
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
                          className="input input-bordered w-full rounded-2xl bg-base-200/40 focus:bg-base-100 focus:border-primary text-base text-left min-h-[48px] pl-4 pr-11"
                        />
                        <FaEnvelope className="w-4 h-4 text-base-content/45 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      <p className="text-xs text-base-content/60">
                        ایمیل شما صرفاً برای ثبت درخواست و ارتباط بعدی استفاده
                        می‌شود.
                      </p>
                    </div>

                    {/* Preferred Reply Method */}
                    <div className="space-y-2">
                      <label className="block text-sm sm:text-base font-bold text-base-content">
                        ۶. روش اعلام نتیجه به شما{' '}
                        <span className="text-error">*</span>
                      </label>
                      <div
                        role="radiogroup"
                        aria-label="روش اعلام نتیجه"
                        className="grid grid-cols-3 gap-2"
                      >
                        {[
                          {
                            id: 'email' as ReplyMethod,
                            label: 'ایمیل',
                            icon: <FaEnvelope className="w-3.5 h-3.5" />,
                          },
                          {
                            id: 'telegram' as ReplyMethod,
                            label: 'تلگرام',
                            icon: <FaTelegram className="w-4 h-4" />,
                          },
                          {
                            id: 'both' as ReplyMethod,
                            label: 'هر دو',
                            icon: <FaCheckCircle className="w-3.5 h-3.5" />,
                          },
                        ].map((option) => {
                          const active = replyMethod === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setReplyMethod(option.id)}
                              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2.5 text-xs sm:text-sm font-semibold min-h-[48px] transition-all cursor-pointer ${
                                active
                                  ? 'bg-primary text-primary-content border-primary shadow-sm'
                                  : 'bg-base-200/40 hover:bg-base-200 text-base-content/80 border-base-300'
                              }`}
                            >
                              {option.icon}
                              <span>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-base-content/60">
                        {replyMethod === 'email'
                          ? 'پاسخ و نتیجه بررسی به ایمیل بالا ارسال می‌شود.'
                          : replyMethod === 'telegram'
                            ? 'نتیجه بررسی به شناسه تلگرام شما پیام داده می‌شود.'
                            : 'نتیجه بررسی هم به ایمیل و هم به تلگرام شما ارسال می‌شود.'}
                      </p>
                    </div>
                  </div>

                  {/* Conditional Telegram ID Input */}
                  {(replyMethod === 'telegram' || replyMethod === 'both') && (
                    <div className="rounded-2xl bg-sky-500/5 border border-sky-500/25 p-4 sm:p-5 space-y-2">
                      <label
                        htmlFor="contact-telegram"
                        className="block text-sm sm:text-base font-bold text-base-content"
                      >
                        شناسه تلگرام شما (Username){' '}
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
                          className="input input-bordered w-full rounded-2xl bg-base-100 focus:border-sky-500 text-base text-left min-h-[48px] pl-4 pr-11"
                        />
                        <FaTelegram className="w-5 h-5 text-sky-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      <p className="text-xs text-base-content/65">
                        شناسه تلگرام را با{' '}
                        <code className="font-mono bg-base-200 px-1.5 py-0.5 rounded">
                          @
                        </code>{' '}
                        یا لینک{' '}
                        <code className="font-mono bg-base-200 px-1.5 py-0.5 rounded">
                          t.me/username
                        </code>{' '}
                        وارد کنید و مطمئن شوید پیام از اکانت‌های ناشناس در
                        تنظیمات حریم خصوصی تلگرامتان بسته نباشد.
                      </p>
                    </div>
                  )}

                  {/* Error Alert */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-error/10 border border-error/30 p-4 text-sm text-error space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <FaExclamationTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <p className="leading-relaxed font-medium">
                          {errorMessage}
                        </p>
                      </div>
                      {isAttachmentBlockedError && (
                        <div className="flex flex-wrap gap-2 pr-7">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => void submitForm(false)}
                            className="btn btn-sm btn-error text-white rounded-xl min-h-[38px]"
                          >
                            ارسال همین پیام بدون تصویر
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Submit Footer */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-base-300/70">
                    <div className="flex items-center gap-2 text-xs text-base-content/65">
                      <FaInfoCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>
                        فیلدهای ستاره‌دار (<span className="text-error">*</span>
                        ) الزامی هستند.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn btn-primary rounded-2xl w-full sm:w-auto px-8 min-h-[52px] text-sm sm:text-base font-bold shadow-lg shadow-primary/25 gap-2.5"
                    >
                      {isSubmitting ? (
                        <>
                          <FaSpinner className="w-4 h-4 animate-spin" />
                          <span>در حال ارسال...</span>
                        </>
                      ) : (
                        <>
                          <FaPaperPlane className="w-4 h-4" />
                          <span>ارسال پیام</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </main>

          {/* Direct Contact Alternative Bar */}
          <section className="card bg-base-100/80 border border-base-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="text-base-content/75 font-medium text-center sm:text-right">
              راه‌های ارتباط مستقیم دیگر:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {ownerTelegram && (
                <a
                  href={`https://t.me/${ownerTelegram.replace(/^@/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/10 text-sky-600 hover:bg-sky-500 hover:text-white border border-sky-500/20 font-semibold transition-colors min-h-[38px]"
                >
                  <FaTelegram className="w-4 h-4" />
                  <span dir="ltr">@{ownerTelegram.replace(/^@/, '')}</span>
                </a>
              )}
              {ownerEmail && (
                <a
                  href={`mailto:${ownerEmail}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white border border-primary/20 font-semibold transition-colors min-h-[38px]"
                >
                  <FaEnvelope className="w-3.5 h-3.5" />
                  <span dir="ltr">{ownerEmail}</span>
                </a>
              )}
            </div>
          </section>

          <footer className="text-center text-xs text-base-content/60 pb-6">
            <p>
              طراحی و توسعه توسط{' '}
              <a
                href="/"
                onClick={(e) => {
                  if (onNavigateHome) {
                    e.preventDefault();
                    onNavigateHome();
                  }
                }}
                className="text-primary hover:underline font-bold"
              >
                محمد حسین کرمی
              </a>
            </p>
          </footer>
        </div>
      </div>
    </HelmetProvider>
  );
};

export default ContactPage;
