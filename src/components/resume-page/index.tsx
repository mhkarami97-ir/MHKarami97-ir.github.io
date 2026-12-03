import { useEffect } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBriefcase,
  FaCode,
  FaEnvelope,
  FaExternalLinkAlt,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
  FaLanguage,
  FaLayerGroup,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPrint,
  FaTelegramPlane,
} from 'react-icons/fa';
import './resume.css';

type ResumePageProps = {
  config: Config;
  onNavigateHome?: () => void;
};

type ContactItem = {
  icon: JSX.Element;
  label: string;
  href?: string;
};

const EXPERIENCE_HIGHLIGHTS: Record<string, string> = {
  'Senior Software Engineer':
    'معماری و توسعه سامانه‌های سازمانی، ارتقای کیفیت کد و هدایت فنی تیم محصول.',
  'Team Lead': 'رهبری تیم توسعه، برنامه‌ریزی و تحویل پروژه‌های نرم‌افزاری.',
  'Backend Developer':
    'طراحی و پیاده‌سازی APIها و سرویس‌های بک‌اند با .NET و SQL Server.',
  FullStack: 'توسعه پایان‌به‌پایان پروژه‌های وب برای مشتریان.',
};

const DEGREE_LABELS: Record<string, string> = {
  Bachelor: 'کارشناسی',
  Master: 'کارشناسی ارشد',
  PhD: 'دکتری',
};

const FIELD_LABELS: Record<string, string> = {
  'Computer Engineer': 'مهندسی کامپیوتر',
  'Computer Engineering': 'مهندسی کامپیوتر',
  'Software Engineer': 'مهندسی نرم‌افزار',
  'Software Engineering': 'مهندسی نرم‌افزار',
};

const faNumber = (value: number): string =>
  new Intl.NumberFormat('fa-IR').format(value);

const JALALI_YEAR_OFFSET = 621;

const faYear = (value: string): string => {
  if (value === 'Present') return 'تا کنون';
  if (!/^\d+$/.test(value)) return value;

  return new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(
    Number(value) - JALALI_YEAR_OFFSET,
  );
};

const ResumePage = ({ config, onNavigateHome }: ResumePageProps) => {
  const social = config.social;
  const name = config.seo?.title?.split('|')[0]?.trim() || 'محمد حسین کرمی';
  const skills = config.skills || [];
  const experiences = config.experiences || [];
  const educations = config.educations || [];

  const contacts: ContactItem[] = [
    {
      icon: <FaMapMarkerAlt />,
      label: 'تهران، ایران',
    },
    social?.email
      ? {
          icon: <FaEnvelope />,
          label: social.email,
          href: `mailto:${social.email}`,
        }
      : null,
    social?.telegram
      ? {
          icon: <FaTelegramPlane />,
          label: `@${social.telegram.replace(/^@/, '')}`,
          href: `https://t.me/${social.telegram.replace(/^@/, '')}`,
        }
      : null,
    social?.linkedin
      ? {
          icon: <FaLinkedin />,
          label: social.linkedin,
          href: `https://www.linkedin.com/in/${social.linkedin}`,
        }
      : null,
    {
      icon: <FaGithub />,
      label: config.github.username,
      href: `https://github.com/${config.github.username}`,
    },
    {
      icon: <FaGlobe />,
      label: 'mhkarami97.ir',
      href: 'https://mhkarami97.ir',
    },
  ].filter(Boolean) as ContactItem[];

  const ghazalApp = config.apps?.items?.find((item) => item.name === 'غزل');
  const aiMeetExtension = config.browserExtensions?.items?.find(
    (item) => item.name === 'Ai Meet',
  );

  const products = [
    ...(ghazalApp ? [{ ...ghazalApp, type: 'اپلیکیشن' }] : []),
    ...(aiMeetExtension ? [{ ...aiMeetExtension, type: 'افزونه مرورگر' }] : []),
    ...(config.software?.items || [])
      .slice(0, 2)
      .map((item) => ({ ...item, type: 'نرم‌افزار' })),
    ...(config.nuget?.items || [])
      .slice(0, 2)
      .map((item) => ({ ...item, type: 'پکیج NuGet' })),
  ].slice(0, 6);

  const stats = [
    { value: config.apps?.items?.length || 0, label: 'وب‌اپلیکیشن' },
    { value: config.nuget?.items?.length || 0, label: 'پکیج NuGet' },
    {
      value: config.browserExtensions?.items?.length || 0,
      label: 'افزونه مرورگر',
    },
    { value: config.software?.items?.length || 0, label: 'نرم‌افزار' },
  ];

  useEffect(() => {
    document.body.classList.add('resume-body');

    return () => {
      document.body.classList.remove('resume-body');
    };
  }, []);

  return (
    <HelmetProvider>
      <div className="resume-root" dir="rtl">
        <Helmet>
          <title>رزومه محمد حسین کرمی | Senior Software Engineer</title>
          <meta
            name="description"
            content="رزومه محمد حسین کرمی، برنامه‌نویس ارشد نرم‌افزار و توسعه‌دهنده فول‌استک .NET؛ سابقه رهبری تیم، معماری نرم‌افزار و ساخت محصولات وب."
          />
          <link rel="canonical" href="https://mhkarami97.ir/resume" />
          <meta
            property="og:title"
            content="رزومه محمد حسین کرمی | Senior Software Engineer"
          />
          <meta
            property="og:description"
            content="تجربه کاری، مهارت‌ها، تحصیلات و محصولات منتخب محمد حسین کرمی."
          />
          <meta property="og:url" content="https://mhkarami97.ir/resume" />
          <meta property="og:type" content="profile" />
        </Helmet>

        <div className="resume-toolbar no-print">
          <div className="resume-toolbar-inner">
            <a
              href="/"
              className="resume-btn resume-btn--ghost"
              onClick={(event) => {
                if (onNavigateHome) {
                  event.preventDefault();
                  onNavigateHome();
                }
              }}
            >
              <FaArrowRight />
              <span>بازگشت</span>
            </a>

            <span className="resume-toolbar-hint">روزمه</span>

            <button
              type="button"
              className="resume-btn resume-btn--primary"
              onClick={() => window.print()}
            >
              <FaPrint />
              <span>چاپ</span>
            </button>
          </div>
        </div>

        <article className="resume-page">
          <header className="resume-header">
            <div className="resume-header-text">
              <p className="resume-kicker">رزومه حرفه‌ای</p>
              <h1 className="resume-name">{name}</h1>
              <p className="resume-role">
                برنامه‌نویس ارشد نرم‌افزار
                <span className="resume-role-dot">·</span>
                <span dir="ltr">Full-Stack .NET Developer</span>
              </p>
              <p className="resume-summary">
                برنامه‌نویس ارشد با بیش از هشت سال تجربه در طراحی، توسعه و
                نگهداری سیستم‌های وب و محصولات دیجیتال. متخصص .NET/C#، SQL و
                فرانت‌اند مدرن (Angular و Vue.js) با تجربه رهبری تیم فنی و ساخت
                ده‌ها وب‌اپلیکیشن، پکیج متن‌باز و ابزار کاربردی.
              </p>

              <ul className="resume-contacts">
                {contacts.map((contact, index) => (
                  <li key={`${contact.href || contact.label}-${index}`}>
                    {contact.href ? (
                      <a
                        href={contact.href}
                        target={
                          contact.href.startsWith('mailto:')
                            ? undefined
                            : '_blank'
                        }
                        rel="noreferrer"
                      >
                        <span className="resume-contact-icon">
                          {contact.icon}
                        </span>
                        <span>{contact.label}</span>
                      </a>
                    ) : (
                      <span className="resume-contact-static">
                        <span className="resume-contact-icon">
                          {contact.icon}
                        </span>
                        <span>{contact.label}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="resume-photo">
              <img src="/my.jpg" alt={name} />
            </div>
          </header>

          <div className="resume-rule" />

          <div className="resume-body">
            <main className="resume-main">
              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaBriefcase />
                  <span>تجربه کاری</span>
                </h2>

                <div className="resume-timeline">
                  {experiences.map((experience, index) => (
                    <div
                      className="resume-experience"
                      key={`${experience.company}-${experience.position}-${index}`}
                    >
                      <div className="resume-experience-head">
                        <div>
                          <h3 className="resume-experience-role">
                            {experience.position}
                          </h3>
                          <p className="resume-experience-company">
                            {experience.companyLink ? (
                              <a
                                href={experience.companyLink}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {experience.company}
                              </a>
                            ) : (
                              experience.company
                            )}
                          </p>
                        </div>
                        <span className="resume-experience-time">
                          {faYear(experience.from)} — {faYear(experience.to)}
                        </span>
                      </div>

                      {experience.position &&
                        EXPERIENCE_HIGHLIGHTS[experience.position] && (
                          <p className="resume-experience-desc">
                            {EXPERIENCE_HIGHLIGHTS[experience.position]}
                          </p>
                        )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaGraduationCap />
                  <span>تحصیلات</span>
                </h2>

                <div className="resume-education-list">
                  {educations.map((education, index) => (
                    <div
                      className="resume-education"
                      key={`${education.institution}-${education.degree}-${index}`}
                    >
                      <div>
                        <h3 className="resume-education-degree">
                          {DEGREE_LABELS[education.degree || ''] ||
                            education.degree}
                          {education.institution && (
                            <>
                              <span className="resume-inline-dot">·</span>
                              {FIELD_LABELS[education.institution] ||
                                education.institution}
                            </>
                          )}
                        </h3>
                      </div>
                      <span className="resume-education-time">
                        {faYear(education.from)} — {faYear(education.to)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </main>

            <aside className="resume-aside">
              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaCode />
                  <span>مهارت‌ها</span>
                </h2>

                <div className="resume-tags">
                  {skills.map((skill) => (
                    <span className="resume-tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaLanguage />
                  <span>زبان‌ها</span>
                </h2>

                <ul className="resume-languages">
                  <li>
                    <span>فارسی</span>
                    <span className="resume-language-level">زبان مادری</span>
                  </li>
                  <li>
                    <span>انگلیسی</span>
                    <span className="resume-language-level">سطح حرفه‌ای</span>
                  </li>
                </ul>
              </section>

              {products.length > 0 && (
                <section className="resume-section">
                  <h2 className="resume-section-title">
                    <FaLayerGroup />
                    <span>محصولات منتخب</span>
                  </h2>

                  <ul className="resume-products">
                    {products.map((product) => (
                      <li key={`${product.type}-${product.name}`}>
                        <a
                          href={product.link}
                          target={
                            product.link.startsWith('/') ? undefined : '_blank'
                          }
                          rel="noreferrer"
                        >
                          <span className="resume-product-name">
                            {product.name}
                          </span>
                          <span className="resume-product-meta">
                            {product.type}
                            <FaExternalLinkAlt />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <span className="resume-stat-icon">+</span>
                  <span>در یک نگاه</span>
                </h2>

                <div className="resume-stats">
                  {stats.map((stat) => (
                    <div className="resume-stat" key={stat.label}>
                      <span className="resume-stat-value">
                        {faNumber(stat.value)}
                      </span>
                      <span className="resume-stat-label">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>

          <footer className="resume-footer">
            <span>mhkarami97.ir</span>
            <span>رزومه محمد حسین کرمی · برنامه‌نویس ارشد نرم‌افزار</span>
          </footer>
        </article>
      </div>
    </HelmetProvider>
  );
};

export default ResumePage;
