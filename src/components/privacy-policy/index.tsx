import { useEffect, type ReactNode } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useLanguage } from '../../i18n';
import LanguageSwitcher from '../language-switcher';

const LINK_CLASS = 'text-primary hover:underline font-medium';
const SITE_URL = 'https://mhkarami97.ir';
const EMAIL = 'mhkarami97@gmail.com';
const GOOGLE_POLICY_URL =
  'https://developers.google.com/terms/api-services-user-data-policy';

const PrivacyPolicy = () => {
  const { language, dir, t, localizePath } = useLanguage();

  useEffect(() => {
    // Set theme attribute to procyon by default or preserve existing
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', 'procyon');
    }
  }, []);

  const siteLink = (
    <a href={SITE_URL} className={LINK_CLASS} target="_blank" rel="noreferrer">
      {SITE_URL}
    </a>
  );

  const emailLink = (
    <a href={`mailto:${EMAIL}`} className={LINK_CLASS}>
      {EMAIL}
    </a>
  );

  const policyLink = (
    <a
      href={GOOGLE_POLICY_URL}
      target="_blank"
      rel="noreferrer"
      className={`${LINK_CLASS} inline-flex items-center gap-1`}
    >
      {t('privacy.section6.policy')}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-3.5 w-3.5 inline"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </a>
  );

  const withToken = (text: string, token: string, node: ReactNode) => {
    const index = text.indexOf(token);
    if (index === -1) return text;
    return (
      <>
        {text.slice(0, index)}
        {node}
        {text.slice(index + token.length)}
      </>
    );
  };

  const numberFormatter = new Intl.NumberFormat(
    language === 'en' ? 'en-US' : 'fa-IR',
  );
  const pageUrl = `${SITE_URL}${language === 'en' ? '/en' : ''}/privacy/`;
  const metaTitle = t('privacy.metaTitle');
  const metaDescription = t('privacy.metaDescription');
  const footerArrow = language === 'en' ? '→' : '←';

  const sections: Array<{ title: string; content: ReactNode }> = [
    {
      title: t('privacy.section1.title'),
      content: (
        <p>{withToken(t('privacy.section1.body'), '{email}', emailLink)}</p>
      ),
    },
    {
      title: t('privacy.section2.title'),
      content: <p>{t('privacy.section2.body')}</p>,
    },
    {
      title: t('privacy.section3.title'),
      content: (
        <ul className="list-disc list-outside space-y-2 ms-4">
          <li>
            <strong>{t('privacy.section3.bullet1Strong')}</strong>{' '}
            {t('privacy.section3.bullet1')}
          </li>
          <li>
            <strong>{t('privacy.section3.bullet2Strong')}</strong>{' '}
            {t('privacy.section3.bullet2')}{' '}
            <code className="text-xs sm:text-sm px-2 py-0.5 rounded bg-base-300 font-mono text-base-content break-all">
              https://www.googleapis.com/auth/drive.appdata
            </code>
          </li>
          <li>{t('privacy.section3.bullet3')}</li>
        </ul>
      ),
    },
    {
      title: t('privacy.section4.title'),
      content: (
        <ul className="list-disc list-outside space-y-2 ms-4">
          <li>{t('privacy.section4.bullet1')}</li>
          <li>{t('privacy.section4.bullet2')}</li>
          <li>{t('privacy.section4.bullet3')}</li>
          <li>{t('privacy.section4.bullet4')}</li>
        </ul>
      ),
    },
    {
      title: t('privacy.section5.title'),
      content: <p>{t('privacy.section5.body')}</p>,
    },
    {
      title: t('privacy.section6.title'),
      content: (
        <p>{withToken(t('privacy.section6.body'), '{policy}', policyLink)}</p>
      ),
    },
    {
      title: t('privacy.section7.title'),
      content: <p>{t('privacy.section7.body')}</p>,
    },
    {
      title: t('privacy.section8.title'),
      content: (
        <ul className="list-disc list-outside space-y-2 ms-4">
          <li>{t('privacy.section8.bullet1')}</li>
          <li>{t('privacy.section8.bullet2')}</li>
          <li>
            {withToken(t('privacy.section8.bullet3'), '{email}', emailLink)}
          </li>
        </ul>
      ),
    },
    {
      title: t('privacy.section9.title'),
      content: <p>{t('privacy.section9.body')}</p>,
    },
    {
      title: t('privacy.section10.title'),
      content: <p>{t('privacy.section10.body')}</p>,
    },
    {
      title: t('privacy.section11.title'),
      content: <p>{t('privacy.section11.body')}</p>,
    },
    {
      title: t('privacy.section12.title'),
      content: (
        <div className="space-y-1">
          <p className="font-semibold text-base-content">
            {t('privacy.section12.name')}
          </p>
          <p>
            {t('privacy.section12.email')} {emailLink}
          </p>
          <p>
            {t('privacy.section12.website')}{' '}
            <a
              href={SITE_URL}
              className={LINK_CLASS}
              target="_blank"
              rel="noreferrer"
            >
              {SITE_URL}
            </a>
          </p>
        </div>
      ),
    },
  ];

  return (
    <HelmetProvider>
      <div
        className="fade-in min-h-screen bg-base-200/40 py-8 px-4 sm:px-6 lg:px-8"
        dir={dir}
        lang={language}
      >
        <Helmet>
          <title>{metaTitle}</title>
          <meta name="description" content={metaDescription} />
          <link rel="canonical" href={pageUrl} />
          <link rel="alternate" hrefLang="fa" href={`${SITE_URL}/privacy/`} />
          <link
            rel="alternate"
            hrefLang="en"
            href={`${SITE_URL}/en/privacy/`}
          />
          <link
            rel="alternate"
            hrefLang="x-default"
            href={`${SITE_URL}/privacy/`}
          />
          <meta property="og:title" content={metaTitle} />
          <meta property="og:description" content={metaDescription} />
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
          {/* Navigation Bar */}
          <div className="flex items-center justify-between mb-6">
            <a
              href={localizePath('/')}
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
              <span>{t('common.backHome')}</span>
            </a>
            <span className="text-xs text-base-content/60 font-mono">
              mhkarami97.ir{language === 'en' ? '/en' : ''}/privacy
            </span>
          </div>

          {/* Main Card */}
          <article className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden rounded-3xl">
            {/* Header Banner */}
            <div className="bg-primary/10 border-b border-base-300 px-6 sm:px-10 py-8">
              <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-content mb-3">
                {t('privacy.badge')}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
                {t('privacy.title')}
              </h1>
              <p className="mt-2 text-sm text-base-content/70">
                {t('privacy.lastUpdated')}{' '}
                <span className="font-medium text-base-content">
                  {t('privacy.lastUpdatedDate')}
                </span>
              </p>
            </div>

            {/* Content Body */}
            <div className="px-6 sm:px-10 py-8 text-base-content/90 space-y-8 leading-relaxed">
              {/* Introduction */}
              <div className="p-4 sm:p-5 rounded-2xl bg-base-200/60 border border-base-300/60 text-base">
                <p>{withToken(t('privacy.intro'), '{site}', siteLink)}</p>
              </div>

              {sections.map((section, index) => (
                <section key={section.title} className="space-y-2">
                  <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/15 text-primary text-sm font-bold">
                      {numberFormatter.format(index + 1)}
                    </span>
                    {section.title}
                  </h2>
                  <div className="ps-9 text-base space-y-2">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>

            {/* Footer inside card */}
            <div className="bg-base-200/50 border-t border-base-300 px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-base-content/60 gap-3">
              <span>{t('privacy.footerRights')}</span>
              <div className="flex items-center gap-3">
                <LanguageSwitcher />
                <a
                  href={localizePath('/')}
                  className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                >
                  {t('privacy.footerBack')} {footerArrow}
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </HelmetProvider>
  );
};

export default PrivacyPolicy;
