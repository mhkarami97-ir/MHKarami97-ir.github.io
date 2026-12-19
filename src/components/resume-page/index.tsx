import { useEffect } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBriefcase,
  FaCode,
  FaDownload,
  FaEnvelope,
  FaFolderOpen,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
  FaLanguage,
  FaLayerGroup,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPrint,
} from 'react-icons/fa';
import { stripLanguagePrefix, useLanguage } from '../../i18n';
import LanguageSwitcher from '../language-switcher';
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

const EXPERIENCE_HIGHLIGHT_KEYS: Record<string, string> = {
  'Senior Software Engineer': 'resume.highlight.senior',
  'Team Lead': 'resume.highlight.lead',
  'Backend Developer': 'resume.highlight.backend',
  'Full-Stack Developer': 'resume.highlight.fullstack',
};

const POSITION_KEYS: Record<string, string> = {
  'Senior Software Engineer': 'resume.position.senior',
  'Team Lead': 'resume.position.lead',
  'Backend Developer': 'resume.position.backend',
  'Full-Stack Developer': 'resume.position.fullstack',
};

const COMPANY_KEYS: Record<string, string> = {
  Freelance: 'resume.company.freelance',
};

const SKILL_GROUP_DEFS: Array<{ key: string; match: string[] }> = [
  {
    key: 'resume.skillGroup.backend',
    match: [
      '.NET / C#',
      'EF Core',
      'Dapper',
      'SQL Server',
      'Redis',
      'Elasticsearch',
      'MediatR',
      'Quartz',
      'gRPC',
    ],
  },
  {
    key: 'resume.skillGroup.messaging',
    match: ['Kafka', 'RabbitMQ'],
  },
  {
    key: 'resume.skillGroup.frontend',
    match: ['Angular', 'Vue.js', 'Nuxt.js', 'JavaScript'],
  },
  {
    key: 'resume.skillGroup.devops',
    match: ['xUnit', 'Serilog', 'Docker', 'Git', 'Grafana', 'Kibana', 'Argo'],
  },
  { key: 'resume.skillGroup.soft', match: ['Leadership'] },
];

const SKILL_LABEL_KEYS: Record<string, string> = {
  Leadership: 'resume.skill.leadership',
};

const DEGREE_KEYS: Record<string, string> = {
  Bachelor: 'resume.bachelor',
  Master: 'resume.master',
  PhD: 'resume.phd',
};

const FIELD_KEYS: Record<string, string> = {
  'Computer Engineer': 'resume.computerEngineering',
  'Computer Engineering': 'resume.computerEngineering',
  'Software Engineer': 'resume.softwareEngineering',
  'Software Engineering': 'resume.softwareEngineering',
};

const JALALI_YEAR_OFFSET = 621;

const ResumePage = ({ config, onNavigateHome }: ResumePageProps) => {
  const { language, dir, t, localizePath } = useLanguage();
  const social = config.social;
  const name =
    config.seo?.title?.split('|')[0]?.trim() ||
    (language === 'en' ? 'Mohammad Hossein Karami' : 'محمد حسین کرمی');
  const skills = config.skills || [];
  const experiences = config.experiences || [];
  const educations = config.educations || [];

  const formatNumber = (value: number): string =>
    new Intl.NumberFormat(language === 'en' ? 'en-US' : 'fa-IR').format(value);

  const startYears = experiences
    .map((experience) => Number(experience.from))
    .filter((year) => Number.isFinite(year) && year > 0);
  const yearsOfExperience =
    startYears.length > 0
      ? Math.max(1, new Date().getFullYear() - Math.min(...startYears))
      : 8;
  const appsCount = config.apps?.items?.length || 0;
  const packagesCount = config.nuget?.items?.length || 0;
  const extensionsCount = config.browserExtensions?.items?.length || 0;
  const softwareCount = config.software?.items?.length || 0;

  const groupedSkillNames = new Set(
    SKILL_GROUP_DEFS.flatMap((group) => group.match),
  );
  const skillGroups = [
    ...SKILL_GROUP_DEFS.map((group) => ({
      key: group.key,
      skills: skills.filter((skill) => group.match.includes(skill)),
    })),
    {
      key: 'resume.skillGroup.other',
      skills: skills.filter((skill) => !groupedSkillNames.has(skill)),
    },
  ].filter((group) => group.skills.length > 0);

  const resumePdfUrl = language === 'en' ? '/resume-en.pdf' : '/resume.pdf';

  const workProjects = config.workProjects || [];
  const projectGroups = Array.from(
    workProjects
      .reduce((groups, project) => {
        const key = project.company || '';
        const existing = groups.get(key);
        groups.set(key, {
          company: project.company,
          companyLink: existing?.companyLink || project.companyLink,
          projects: [...(existing?.projects || []), project],
        });
        return groups;
      }, new Map<string, { company?: string; companyLink?: string; projects: WorkProject[] }>())
      .values(),
  );

  const formatYear = (value: string): string => {
    if (value === 'Present') return t('resume.present');
    if (!/^\d+$/.test(value)) return value;

    if (language === 'en') return value;

    return new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(
      Number(value) - JALALI_YEAR_OFFSET,
    );
  };

  const formatRange = (from: string, to: string): string =>
    from === to ? formatYear(from) : `${formatYear(from)} – ${formatYear(to)}`;

  const contacts: ContactItem[] = [
    {
      icon: <FaMapMarkerAlt />,
      label: t('resume.location'),
    },
    social?.email
      ? {
          icon: <FaEnvelope />,
          label: social.email,
          href: `mailto:${social.email}`,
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

  const ghazalApp = config.apps?.items?.find(
    (item) => stripLanguagePrefix(item.link) === '/p/mhk.ghazal',
  );
  const aiMeetExtension = config.browserExtensions?.items?.find(
    (item) => stripLanguagePrefix(item.link) === '/p/ai-meet',
  );

  const products = [
    ...(ghazalApp ? [{ ...ghazalApp, type: t('resume.type.app') }] : []),
    ...(aiMeetExtension
      ? [{ ...aiMeetExtension, type: t('resume.type.extension') }]
      : []),
    ...(config.software?.items || [])
      .slice(0, 2)
      .map((item) => ({ ...item, type: t('resume.type.software') })),
    ...(config.nuget?.items || [])
      .slice(0, 2)
      .map((item) => ({ ...item, type: t('resume.type.package') })),
  ].slice(0, 6);

  const stats = [
    {
      value: config.apps?.items?.length || 0,
      label: t('resume.webApps'),
    },
    { value: config.nuget?.items?.length || 0, label: t('resume.packages') },
    {
      value: config.browserExtensions?.items?.length || 0,
      label: t('resume.browserExtensions'),
    },
    {
      value: config.software?.items?.length || 0,
      label: t('resume.software'),
    },
  ];

  useEffect(() => {
    document.body.classList.add('resume-body-host');

    return () => {
      document.body.classList.remove('resume-body-host');
    };
  }, []);

  return (
    <HelmetProvider>
      <div className="resume-root" dir={dir} lang={language}>
        <Helmet>
          <title>{t('resume.title')}</title>
          <meta name="description" content={t('resume.metaDescription')} />
          <link
            rel="canonical"
            href={`https://mhkarami97.ir${language === 'en' ? '/en' : ''}/resume`}
          />
          <link
            rel="alternate"
            hrefLang="fa"
            href="https://mhkarami97.ir/resume"
          />
          <link
            rel="alternate"
            hrefLang="en"
            href="https://mhkarami97.ir/en/resume"
          />
          <link
            rel="alternate"
            hrefLang="x-default"
            href="https://mhkarami97.ir/resume"
          />
          <meta property="og:title" content={t('resume.title')} />
          <meta property="og:description" content={t('resume.ogDescription')} />
          <meta
            property="og:url"
            content={`https://mhkarami97.ir${language === 'en' ? '/en' : ''}/resume`}
          />
          <meta property="og:type" content="profile" />
          <meta
            property="og:locale"
            content={language === 'en' ? 'en_US' : 'fa_IR'}
          />
          <meta
            property="og:locale:alternate"
            content={language === 'en' ? 'fa_IR' : 'en_US'}
          />
          <meta property="og:image" content="https://mhkarami97.ir/my.jpg" />
          <meta name="twitter:card" content="summary" />
          <meta name="twitter:title" content={t('resume.title')} />
          <meta
            name="twitter:description"
            content={t('resume.ogDescription')}
          />
          <meta name="twitter:image" content="https://mhkarami97.ir/my.jpg" />
        </Helmet>

        <div className="resume-toolbar no-print">
          <div className="resume-toolbar-inner">
            <a
              href={localizePath('/')}
              className="resume-btn resume-btn--ghost"
              onClick={(event) => {
                if (onNavigateHome) {
                  event.preventDefault();
                  onNavigateHome();
                }
              }}
            >
              <FaArrowRight
                aria-hidden="true"
                className={language === 'en' ? 'rotate-180' : undefined}
              />
              <span>{t('common.back')}</span>
            </a>

            <span className="resume-toolbar-hint">{t('resume.kicker')}</span>

            <div className="flex items-center gap-2">
              <a
                href={resumePdfUrl}
                download
                className="resume-btn resume-btn--ghost"
              >
                <FaDownload aria-hidden="true" />
                <span>{t('resume.download')}</span>
              </a>
              <button
                type="button"
                className="resume-btn resume-btn--primary"
                onClick={() => window.print()}
              >
                <FaPrint aria-hidden="true" />
                <span>{t('resume.print')}</span>
              </button>
            </div>
          </div>
        </div>

        <article className="resume-page">
          <header className="resume-header">
            <div className="resume-header-text">
              <p className="resume-kicker">{t('resume.kicker')}</p>
              <h1 className="resume-name">{name}</h1>
              <p className="resume-role">
                {t('resume.role')}
                <span className="resume-role-dot" aria-hidden="true">
                  ·
                </span>
                <span dir="ltr">Full-Stack .NET Developer</span>
              </p>
              <p className="resume-summary">
                {t('resume.summary', {
                  years: formatNumber(yearsOfExperience),
                  apps: formatNumber(appsCount),
                  packages: formatNumber(packagesCount),
                  extensions: formatNumber(extensionsCount),
                  software: formatNumber(softwareCount),
                })}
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
                        <span
                          className="resume-contact-icon"
                          aria-hidden="true"
                        >
                          {contact.icon}
                        </span>
                        <span>{contact.label}</span>
                      </a>
                    ) : (
                      <span className="resume-contact-static">
                        <span
                          className="resume-contact-icon"
                          aria-hidden="true"
                        >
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
                  <FaBriefcase aria-hidden="true" />
                  <span>{t('resume.experience')}</span>
                </h2>

                <div className="resume-timeline">
                  {experiences.map((experience, index) => {
                    const highlightKey = experience.position
                      ? EXPERIENCE_HIGHLIGHT_KEYS[experience.position]
                      : undefined;
                    const roleKey = experience.position
                      ? POSITION_KEYS[experience.position]
                      : undefined;
                    const companyKey = experience.company
                      ? COMPANY_KEYS[experience.company]
                      : undefined;
                    const roleLabel = roleKey
                      ? t(roleKey)
                      : experience.position;
                    const companyLabel = companyKey
                      ? t(companyKey)
                      : experience.company;
                    const highlightItems = highlightKey
                      ? t(highlightKey)
                          .split('\n')
                          .map((item) => item.trim())
                          .filter(Boolean)
                      : [];

                    return (
                      <div
                        className="resume-experience"
                        key={`${experience.company}-${experience.position}-${index}`}
                      >
                        <div className="resume-experience-head">
                          <div>
                            <h3 className="resume-experience-role">
                              {roleLabel}
                            </h3>
                            <p className="resume-experience-company">
                              {experience.companyLink ? (
                                <a
                                  href={experience.companyLink}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {companyLabel}
                                </a>
                              ) : (
                                companyLabel
                              )}
                            </p>
                          </div>
                          <span className="resume-experience-time">
                            {formatYear(experience.from)} -{' '}
                            {formatYear(experience.to)}
                          </span>
                        </div>

                        {highlightItems.length > 0 && (
                          <ul className="resume-experience-list">
                            {highlightItems.map((item, itemIndex) => (
                              <li key={itemIndex}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {projectGroups.length > 0 && (
                <section className="resume-section">
                  <h2 className="resume-section-title">
                    <FaFolderOpen aria-hidden="true" />
                    <span>{t('resume.projects')}</span>
                  </h2>

                  {projectGroups.map((group) => (
                    <div
                      className="resume-project-group"
                      key={group.company || 'work-projects'}
                    >
                      {group.company && (
                        <p className="resume-project-company">
                          {group.companyLink ? (
                            <a
                              href={group.companyLink}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {group.company}
                            </a>
                          ) : (
                            group.company
                          )}
                        </p>
                      )}
                      <ul className="resume-projects">
                        {group.projects.map((project) => (
                          <li key={`${project.name}-${project.from}`}>
                            <span className="resume-project-head">
                              <span className="resume-project-name" dir="ltr">
                                {project.name}
                              </span>
                              <span className="resume-project-time">
                                {formatRange(project.from, project.to)}
                              </span>
                            </span>
                            {project.tech && project.tech.length > 0 && (
                              <span className="resume-project-tech">
                                {project.tech.join(' · ')}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>
              )}

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaGraduationCap aria-hidden="true" />
                  <span>{t('resume.education')}</span>
                </h2>

                <div className="resume-education-list">
                  {educations.map((education, index) => (
                    <div
                      className="resume-education"
                      key={`${education.institution}-${education.degree}-${index}`}
                    >
                      <div>
                        <h3 className="resume-education-degree">
                          {DEGREE_KEYS[education.degree || '']
                            ? t(DEGREE_KEYS[education.degree || ''])
                            : education.degree}
                          {education.institution && (
                            <>
                              <span
                                className="resume-inline-dot"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              {FIELD_KEYS[education.institution]
                                ? t(FIELD_KEYS[education.institution])
                                : education.institution}
                            </>
                          )}
                        </h3>
                      </div>
                      <span className="resume-education-time">
                        {formatYear(education.from)} -{' '}
                        {formatYear(education.to)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </main>

            <aside className="resume-aside">
              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaCode aria-hidden="true" />
                  <span>{t('resume.skills')}</span>
                </h2>

                <div className="resume-skill-groups">
                  {skillGroups.map((group) => (
                    <div className="resume-skill-group" key={group.key}>
                      <span className="resume-skill-group-title">
                        {t(group.key)}
                      </span>
                      <div className="resume-tags">
                        {group.skills.map((skill) => (
                          <span className="resume-tag" key={skill}>
                            {SKILL_LABEL_KEYS[skill]
                              ? t(SKILL_LABEL_KEYS[skill])
                              : skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <FaLanguage aria-hidden="true" />
                  <span>{t('resume.languages')}</span>
                </h2>

                <ul className="resume-languages">
                  <li>
                    <span>{t('resume.persian')}</span>
                    <span className="resume-language-level">
                      {t('resume.native')}
                    </span>
                  </li>
                  <li>
                    <span>{t('resume.english')}</span>
                    <span className="resume-language-level">
                      {t('resume.professional')}
                    </span>
                  </li>
                </ul>
              </section>

              {products.length > 0 && (
                <section className="resume-section">
                  <h2 className="resume-section-title">
                    <FaLayerGroup aria-hidden="true" />
                    <span>{t('resume.products')}</span>
                  </h2>

                  <ul className="resume-products">
                    {products.map((product) => (
                      <li key={`${product.type}-${product.name}`}>
                        <a
                          href={localizePath(product.link)}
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
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="resume-section">
                <h2 className="resume-section-title">
                  <span className="resume-stat-icon" aria-hidden="true">
                    +
                  </span>
                  <span>{t('resume.atAGlance')}</span>
                </h2>

                <div className="resume-stats">
                  {stats.map((stat) => (
                    <div className="resume-stat" key={stat.label}>
                      <span className="resume-stat-value">
                        {formatNumber(stat.value)}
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
            <span>{t('resume.footer')}</span>
            <span className="no-print">
              <LanguageSwitcher />
            </span>
          </footer>
        </article>
      </div>
    </HelmetProvider>
  );
};

export default ResumePage;
