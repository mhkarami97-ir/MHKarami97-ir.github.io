import { useEffect, type ReactNode } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useLanguage } from '../../i18n';
import { getExtensionPrivacy } from '../../data/extension-privacy';
import { getProductById } from '../../data/products-en';
import LanguageSwitcher from '../language-switcher';

const LINK_CLASS = 'text-primary hover:underline font-medium';
const SITE_URL = 'https://mhkarami97.ir';
const EMAIL = 'mhkarami97@gmail.com';

const renderWithTokens = (text: string): ReactNode[] =>
  text.split(/(\{email\}|\{site\})/g).map((part, index) => {
    if (part === '{email}') {
      return (
        <a key={index} href={`mailto:${EMAIL}`} className={LINK_CLASS}>
          {EMAIL}
        </a>
      );
    }
    if (part === '{site}') {
      return (
        <a
          key={index}
          href={SITE_URL}
          className={LINK_CLASS}
          target="_blank"
          rel="noreferrer"
        >
          {SITE_URL}
        </a>
      );
    }
    return part;
  });

const ExtensionPrivacyPolicy = ({ slug }: { slug: string }) => {
  const { language, dir, t, localizePath } = useLanguage();
  const policy = getExtensionPrivacy(slug, language);
  const product = getProductById(slug, language);

  useEffect(() => {
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', 'procyon');
    }
  }, []);

  if (!policy) {
    return (
      <HelmetProvider>
        <div
          className="min-h-screen bg-base-200/40 flex flex-col items-center justify-center p-6 text-center"
          dir={dir}
        >
          <Helmet>
            <title>{`${t('extensionPrivacy.notFoundTitle')} | ${language === 'en' ? 'Mohammad Hossein Karami' : 'محمد حسین کرمی'}`}</title>
          </Helmet>
          <div className="card bg-base-100 shadow-xl border border-base-300 p-8 max-w-md w-full rounded-3xl">
            <h1 className="text-2xl font-bold text-base-content mb-3">
              {t('extensionPrivacy.notFoundTitle')}
            </h1>
            <p className="text-sm text-base-content/70 mb-6">
              {t('extensionPrivacy.notFoundDesc', { slug })}
            </p>
            <a
              href={localizePath('/')}
              className="btn btn-primary rounded-2xl w-full"
            >
              {t('common.backHome')}
            </a>
          </div>
        </div>
      </HelmetProvider>
    );
  }

  const languagePrefix = language === 'en' ? '/en' : '';
  const pageUrl = `${SITE_URL}${languagePrefix}/privacy/${policy.slug}/`;
  const faUrl = `${SITE_URL}/privacy/${policy.slug}/`;
  const enUrl = `${SITE_URL}/en/privacy/${policy.slug}/`;
  const productPagePath = `/p/${policy.slug}`;
  const footerArrow = language === 'en' ? '→' : '←';
  const numberFormatter = new Intl.NumberFormat(
    language === 'en' ? 'en-US' : 'fa-IR',
  );

  return (
    <HelmetProvider>
      <div
        className="fade-in min-h-screen bg-base-200/40 py-8 px-4 sm:px-6 lg:px-8 text-base-content"
        dir={dir}
        lang={language}
      >
        <Helmet>
          <title>{`${policy.title} | ${language === 'en' ? 'Mohammad Hossein Karami' : 'محمد حسین کرمی'}`}</title>
          <meta name="description" content={policy.metaDescription} />
          <link rel="canonical" href={pageUrl} />
          <link rel="alternate" hrefLang="fa" href={faUrl} />
          <link rel="alternate" hrefLang="en" href={enUrl} />
          <link rel="alternate" hrefLang="x-default" href={faUrl} />
          <meta property="og:title" content={policy.title} />
          <meta property="og:description" content={policy.metaDescription} />
          <meta property="og:url" content={pageUrl} />
          <meta property="og:type" content="website" />
          <meta
            property="og:locale"
            content={language === 'en' ? 'en_US' : 'fa_IR'}
          />
          <meta
            property="og:locale:alternate"
            content={language === 'en' ? 'fa_IR' : 'en_US'}
          />
          <meta name="robots" content="index, follow" />
        </Helmet>

        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
            <a
              href={localizePath(productPagePath)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-base-100 hover:bg-base-200 text-base-content border border-base-300 shadow-sm transition-all duration-200 hover:scale-[1.02]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span>{t('extensionPrivacy.backToProduct')}</span>
            </a>
            <span className="text-xs text-base-content/60 font-mono">
              mhkarami97.ir{languagePrefix}/privacy/{policy.slug}
            </span>
          </div>

          <article className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden rounded-3xl">
            <div className="bg-primary/10 border-b border-base-300 px-6 sm:px-10 py-8">
              <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-content mb-3">
                {t('extensionPrivacy.badge')}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
                {policy.title}
              </h1>
              <p className="mt-2 text-sm text-base-content/70">
                {t('privacy.lastUpdated')}{' '}
                <span className="font-medium text-base-content">
                  {policy.updated}
                </span>
              </p>
              {product && (
                <p className="mt-1 text-sm text-base-content/70">
                  {product.name}
                </p>
              )}
            </div>

            <div className="px-6 sm:px-10 py-8 text-base-content/90 space-y-8 leading-relaxed">
              <div className="p-4 sm:p-5 rounded-2xl bg-base-200/60 border border-base-300/60 text-base">
                <p>{renderWithTokens(policy.intro)}</p>
              </div>

              {policy.sections.map((section, index) => (
                <section key={section.title} className="space-y-2">
                  <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/15 text-primary text-sm font-bold flex-shrink-0">
                      {numberFormatter.format(index + 1)}
                    </span>
                    {section.title}
                  </h2>
                  <div className="ps-9 text-base space-y-2">
                    {section.paragraphs?.map((paragraph) => (
                      <p key={paragraph}>{renderWithTokens(paragraph)}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc list-outside space-y-2 ms-4">
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{renderWithTokens(bullet)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </div>

            <div className="bg-base-200/50 border-t border-base-300 px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-base-content/60 gap-3">
              <span>{t('privacy.footerRights')}</span>
              <div className="flex items-center gap-3">
                <LanguageSwitcher />
                <a
                  href={localizePath(productPagePath)}
                  className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                >
                  {product?.name || policy.slug} {footerArrow}
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </HelmetProvider>
  );
};

export default ExtensionPrivacyPolicy;
