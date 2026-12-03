import { useCallback, useEffect, useMemo, useState } from 'react';
import axios, { AxiosError } from 'axios';
import { formatDistance } from 'date-fns';
import {
  CustomError,
  GENERIC_ERROR,
  INVALID_CONFIG_ERROR,
  INVALID_GITHUB_USERNAME_ERROR,
  setTooManyRequestError,
} from '../constants/errors';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import '../assets/index.css';
import { getInitialTheme, getSanitizedConfig, setupHotjar } from '../utils';
import { SanitizedConfig } from '../interfaces/sanitized-config';
import ErrorPage from './error-page';
import HeadTagEditor from './head-tag-editor';
import { DEFAULT_THEMES } from '../constants/default-themes';
import ThemeChanger from './theme-changer';
import { BG_COLOR } from '../constants';
import AvatarCard from './avatar-card';
import { Profile } from '../interfaces/profile';
import DetailsCard from './details-card';
import WebSitesCard from './website-card';
import SkillCard from './skill-card';
import ExperienceCard from './experience-card';
import EducationCard from './education-card';
import CertificationCard from './certification-card';
import { GithubProject } from '../interfaces/github-project';
import GithubProjectCard from './github-project-card';
import ExternalProjectCard from './external-project-card';
import BlogCard from './blog-card';
import Footer from './footer';
import PublicationCard from './publication-card';
import AppIconsCard from './app-icons-card';
import BrowserExtensionsCard from './browser-extensions-card';
import JetbrainsCard from './jetbrains-card';
import NpmCard from './npm-card';
import NugetCard from './nuget-card';
import TelegramListCard from './telegram-list-card';
import ToolsCard from './tool-card';
import GameIconsCard from './game-icons-card';
import SoftwareCard from './software-card';
import { useLanguage } from '../i18n';

/**
 * Renders the GitProfile component.
 *
 * @param {Object} config - the configuration object
 * @return {JSX.Element} the rendered GitProfile component
 */
const GitProfile = ({ config }: { config: Config }) => {
  const { language, t } = useLanguage();
  const sanitizedConfig = useMemo(
    () => getSanitizedConfig(config) as SanitizedConfig,
    [config],
  );
  const [theme, setTheme] = useState<string>(DEFAULT_THEMES[0]);
  const [error, setError] = useState<CustomError | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [githubProjects, setGithubProjects] = useState<GithubProject[]>([]);

  const HALF_WIDTH_GRID =
    'grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch ' +
    'lg:[&>*:first-child:nth-last-child(odd)]:col-span-2';

  const getGithubProjects = useCallback(
    async (publicRepoCount: number): Promise<GithubProject[]> => {
      if (sanitizedConfig.projects.github.mode === 'automatic') {
        if (publicRepoCount === 0) {
          return [];
        }

        const excludeRepo =
          sanitizedConfig.projects.github.automatic.exclude.projects
            .map((project) => `+-repo:${project}`)
            .join('');

        const query = `user:${sanitizedConfig.github.username}+fork:${!sanitizedConfig.projects.github.automatic.exclude.forks}${excludeRepo}`;
        const url = `https://api.github.com/search/repositories?q=${query}&sort=${sanitizedConfig.projects.github.automatic.sortBy}&per_page=${sanitizedConfig.projects.github.automatic.limit}&type=Repositories`;

        const repoResponse = await axios.get(url, {
          headers: { 'Content-Type': 'application/vnd.github.v3+json' },
        });
        const repoData = repoResponse.data;

        return repoData.items;
      } else {
        if (sanitizedConfig.projects.github.manual.projects.length === 0) {
          return [];
        }
        const repos = sanitizedConfig.projects.github.manual.projects
          .map((project) => `+repo:${project}`)
          .join('');

        const url = `https://api.github.com/search/repositories?q=${repos}+fork:true&type=Repositories`;

        const repoResponse = await axios.get(url, {
          headers: { 'Content-Type': 'application/vnd.github.v3+json' },
        });
        const repoData = repoResponse.data;

        return repoData.items;
      }
    },
    [
      sanitizedConfig.github.username,
      sanitizedConfig.projects.github.mode,
      sanitizedConfig.projects.github.manual.projects,
      sanitizedConfig.projects.github.automatic.sortBy,
      sanitizedConfig.projects.github.automatic.limit,
      sanitizedConfig.projects.github.automatic.exclude.forks,
      sanitizedConfig.projects.github.automatic.exclude.projects,
    ],
  );

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `https://api.github.com/users/${sanitizedConfig.github.username}`,
      );
      const data = response.data;

      setProfile({
        avatar: data.avatar_url,
        name: data.name || ' ',
        bio: data.bio || '',
        location: data.location || '',
        company: data.company || '',
      });

      if (!sanitizedConfig.projects.github.display) {
        return;
      }

      setGithubProjects(await getGithubProjects(data.public_repos));
    } catch (error) {
      handleError(error as AxiosError | Error);
    } finally {
      setLoading(false);
    }
  }, [
    sanitizedConfig.github.username,
    sanitizedConfig.projects.github.display,
    getGithubProjects,
  ]);

  useEffect(() => {
    if (Object.keys(sanitizedConfig).length === 0) {
      setError(INVALID_CONFIG_ERROR);
    } else {
      setError(null);
      setTheme(getInitialTheme(sanitizedConfig.themeConfig));
      setupHotjar(sanitizedConfig.hotjar);
      loadData();
    }
  }, [sanitizedConfig, loadData]);

  useEffect(() => {
    theme && document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleError = (error: AxiosError | Error): void => {
    console.error('Error:', error);

    if (error instanceof AxiosError) {
      try {
        const reset = formatDistance(
          new Date(error.response?.headers?.['x-ratelimit-reset'] * 1000),
          new Date(),
          { addSuffix: true },
        );

        if (typeof error.response?.status === 'number') {
          switch (error.response.status) {
            case 403:
              setError(setTooManyRequestError(reset));
              break;
            case 404:
              setError(INVALID_GITHUB_USERNAME_ERROR);
              break;
            default:
              setError(GENERIC_ERROR);
              break;
          }
        } else {
          setError(GENERIC_ERROR);
        }
      } catch (innerError) {
        setError(GENERIC_ERROR);
      }
    } else {
      setError(GENERIC_ERROR);
    }
  };

  const seoTitle =
    config.seo?.title ||
    (language === 'en'
      ? 'Mohammad Hossein Karami | Senior Software Engineer'
      : 'محمد حسین کرمی | Mohammad Hossein Karami');
  const seoDescription =
    config.seo?.description ||
    (language === 'en'
      ? 'Mohammad Hossein Karami — senior software engineer, full-stack .NET developer, and builder of practical web apps, open-source packages, and developer tools.'
      : 'محمد حسین کرمی (Mohammad Hossein Karami) | برنامه‌نویس ارشد و توسعه‌دهنده نرم‌افزار');
  const seoUrl = `https://mhkarami97.ir${language === 'en' ? '/en' : '/'}`;

  return (
    <HelmetProvider>
      <div className="fade-in h-screen">
        {error ? (
          <ErrorPage
            status={error.status}
            title={error.title}
            subTitle={error.subTitle}
          />
        ) : (
          <>
            <HeadTagEditor
              googleAnalyticsId={sanitizedConfig.googleAnalytics.id}
              appliedTheme={theme}
            />
            <Helmet>
              <title>{seoTitle}</title>
              <meta name="description" content={seoDescription} />
              <link rel="canonical" href={seoUrl} />
              <link
                rel="alternate"
                hrefLang="fa"
                href="https://mhkarami97.ir/"
              />
              <link
                rel="alternate"
                hrefLang="en"
                href="https://mhkarami97.ir/en"
              />
              <link
                rel="alternate"
                hrefLang="x-default"
                href="https://mhkarami97.ir/"
              />
              <meta property="og:title" content={seoTitle} />
              <meta property="og:description" content={seoDescription} />
              <meta property="og:url" content={seoUrl} />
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
            <div className={`p-4 lg:p-10 min-h-full ${BG_COLOR}`}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 rounded-box">
                <div className="col-span-1">
                  <div className="grid grid-cols-1 gap-6">
                    {!sanitizedConfig.themeConfig.disableSwitch && (
                      <ThemeChanger
                        theme={theme}
                        setTheme={setTheme}
                        loading={loading}
                        themeConfig={sanitizedConfig.themeConfig}
                      />
                    )}
                    <AvatarCard
                      profile={
                        profile && language === 'en'
                          ? { ...profile, bio: t('home.bio') }
                          : profile
                      }
                      loading={loading}
                      avatarRing={sanitizedConfig.themeConfig.displayAvatarRing}
                      resumeFileUrl={sanitizedConfig.resume.fileUrl}
                    />
                    <DetailsCard
                      profile={profile}
                      loading={loading}
                      github={sanitizedConfig.github}
                      social={sanitizedConfig.social}
                    />
                    {sanitizedConfig.experiences.length !== 0 && (
                      <ExperienceCard
                        loading={loading}
                        experiences={sanitizedConfig.experiences}
                      />
                    )}
                    {sanitizedConfig.educations.length !== 0 && (
                      <EducationCard
                        loading={loading}
                        educations={sanitizedConfig.educations}
                      />
                    )}
                    {sanitizedConfig.certifications.length !== 0 && (
                      <CertificationCard
                        loading={loading}
                        certifications={sanitizedConfig.certifications}
                      />
                    )}
                    {sanitizedConfig.skills.length !== 0 && (
                      <SkillCard
                        loading={loading}
                        skills={sanitizedConfig.skills}
                      />
                    )}
                    {sanitizedConfig.website != null && (
                      <WebSitesCard
                        profile={profile}
                        loading={loading}
                        website={sanitizedConfig.website}
                      />
                    )}
                    {sanitizedConfig.tool != null && (
                      <ToolsCard
                        profile={profile}
                        loading={loading}
                        tool={sanitizedConfig.tool}
                      />
                    )}
                    {sanitizedConfig.telegramBots.items.length !== 0 && (
                      <TelegramListCard
                        header={sanitizedConfig.telegramBots.header}
                        items={sanitizedConfig.telegramBots.items}
                        loading={loading}
                      />
                    )}
                    {sanitizedConfig.telegramChannels.items.length !== 0 && (
                      <TelegramListCard
                        header={sanitizedConfig.telegramChannels.header}
                        items={sanitizedConfig.telegramChannels.items}
                        loading={loading}
                      />
                    )}
                  </div>
                </div>
                <div className="lg:col-span-2 col-span-1">
                  <div className="grid grid-cols-1 gap-6">
                    {sanitizedConfig.projects.github.display && (
                      <GithubProjectCard
                        header={sanitizedConfig.projects.github.header}
                        limit={sanitizedConfig.projects.github.automatic.limit}
                        githubProjects={githubProjects}
                        loading={loading}
                        username={sanitizedConfig.github.username}
                        googleAnalyticsId={sanitizedConfig.googleAnalytics.id}
                      />
                    )}
                    {sanitizedConfig.publications.length !== 0 && (
                      <PublicationCard
                        loading={loading}
                        publications={sanitizedConfig.publications}
                      />
                    )}
                    {sanitizedConfig.projects.external.projects.length !==
                      0 && (
                      <ExternalProjectCard
                        loading={loading}
                        header={sanitizedConfig.projects.external.header}
                        externalProjects={
                          sanitizedConfig.projects.external.projects
                        }
                        googleAnalyticId={sanitizedConfig.googleAnalytics.id}
                      />
                    )}
                    {sanitizedConfig.blog.display && (
                      <BlogCard
                        loading={loading}
                        googleAnalyticsId={sanitizedConfig.googleAnalytics.id}
                        blog={sanitizedConfig.blog}
                      />
                    )}
                    <div className={HALF_WIDTH_GRID}>
                      {sanitizedConfig.apps.items.length !== 0 && (
                        <AppIconsCard
                          loading={loading}
                          apps={sanitizedConfig.apps}
                        />
                      )}
                      {sanitizedConfig.nuget.items.length !== 0 && (
                        <NugetCard
                          loading={loading}
                          nugets={sanitizedConfig.nuget}
                        />
                      )}
                      {sanitizedConfig.browserExtensions.items.length !== 0 && (
                        <BrowserExtensionsCard
                          loading={loading}
                          browserExtensions={sanitizedConfig.browserExtensions}
                        />
                      )}
                      {sanitizedConfig.games.items.length !== 0 && (
                        <GameIconsCard
                          loading={loading}
                          games={sanitizedConfig.games}
                        />
                      )}
                      {sanitizedConfig.software.items.length !== 0 && (
                        <SoftwareCard
                          loading={loading}
                          software={sanitizedConfig.software}
                        />
                      )}
                      {sanitizedConfig.npm.items.length !== 0 && (
                        <NpmCard loading={loading} npms={sanitizedConfig.npm} />
                      )}
                      {sanitizedConfig.jetbrains.items.length !== 0 && (
                        <JetbrainsCard
                          loading={loading}
                          jetbrains={sanitizedConfig.jetbrains}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {sanitizedConfig.footer && (
              <footer
                className={`p-4 footer ${BG_COLOR} text-base-content footer-center`}
              >
                <div className="card compact bg-base-100 shadow">
                  <Footer content={sanitizedConfig.footer} loading={loading} />
                </div>
              </footer>
            )}
          </>
        )}
      </div>
    </HelmetProvider>
  );
};

export default GitProfile;
