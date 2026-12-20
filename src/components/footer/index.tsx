import { FaMoon, FaSun } from 'react-icons/fa';
import { useLanguage } from '../../i18n';
import type { Theme } from '../../theme';
import { skeleton } from '../../utils';
import LanguageSwitcher from '../language-switcher';

const Footer = ({
  content,
  loading,
  theme,
  onToggleTheme,
}: {
  content: string | null;
  loading: boolean;
  theme: Theme;
  onToggleTheme: () => void;
}) => {
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const toggleLabel = isDark ? t('common.lightMode') : t('common.darkMode');

  return (
    <div className="flex w-full flex-nowrap items-center justify-between gap-x-1.5 sm:gap-x-4">
      <div className="min-w-0 text-[11px] leading-5 text-base-content/70 sm:text-sm [&_a:hover]:underline">
        {content ? (
          loading ? (
            skeleton({ widthCls: 'w-52', heightCls: 'h-6' })
          ) : (
            <div dangerouslySetInnerHTML={{ __html: content }} />
          )
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-pressed={isDark}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-base-300 bg-base-100/90 text-base-content/70 shadow-sm transition-colors hover:bg-base-200 hover:text-base-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:w-8"
        >
          {isDark ? (
            <FaSun className="h-3.5 w-3.5" />
          ) : (
            <FaMoon className="h-3.5 w-3.5" />
          )}
        </button>
        <LanguageSwitcher />
      </div>
    </div>
  );
};

export default Footer;
