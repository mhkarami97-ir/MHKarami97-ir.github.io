import { FaGlobe } from 'react-icons/fa';
import { useLanguage, type Language } from '../../i18n';

const OPTIONS: Array<{ value: Language; label: string }> = [
  { value: 'fa', label: 'فارسی' },
  { value: 'en', label: 'English' },
];

/**
 * Small language selector shown in the footer.
 * The active language is highlighted and switching updates the URL.
 */
const LanguageSwitcher = ({ className = '' }: { className?: string }) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border border-base-300 bg-base-100/90 p-0.5 shadow-sm sm:gap-1 sm:p-1 ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      <span
        className="hidden pl-2 pr-1 text-base-content/50 sm:inline-flex"
        aria-hidden="true"
      >
        <FaGlobe className="h-3.5 w-3.5" />
      </span>
      {OPTIONS.map((option) => {
        const active = option.value === language;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={active}
            lang={option.value}
            className={`rounded-full px-1 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
              active
                ? 'bg-primary text-primary-content shadow-sm'
                : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
