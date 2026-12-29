import { Fragment } from 'react';
import {
  FaToolbox,
  FaGamepad,
  FaMagic,
  FaCalendarTimes,
  FaDollarSign,
  FaRunning,
  FaTasks,
  FaCalendarCheck,
  FaCar,
  FaBookOpen,
  FaLink,
  FaMotorcycle,
  FaShopify,
  FaWrench,
  FaBurn,
  FaTelegramPlane,
  FaPlane,
  FaUniversity,
  FaAngleDoubleUp,
  FaTools,
  FaHospitalSymbol,
  FaCloud,
  FaLanguage,
  FaPenNib,
  FaBookReader,
  FaVideo,
  FaArrowLeft,
  FaCube,
  FaGlobe,
  FaLaptop,
  FaPlug,
  FaPuzzlePiece,
  FaThLarge,
} from 'react-icons/fa';
import { Profile } from '../../interfaces/profile';
import {
  SanitizedTool,
  LinkItemValue,
} from '../../interfaces/sanitized-config';
import { skeleton } from '../../utils';
import { getProductById } from '../../data/products-en';
import { useLanguage, type Language } from '../../i18n';

type Props = {
  profile: Profile | null;
  loading: boolean;
  tool: SanitizedTool;
};

const resolveLink = (val?: string) => {
  if (!val) return '';
  if (
    val.startsWith('/') ||
    val.startsWith('http://') ||
    val.startsWith('https://')
  ) {
    return val;
  }
  return `https://${val}`;
};

const resolveDisplay = (val?: string, language: Language = 'fa') => {
  if (!val) return '';
  const match = val.match(/^\/(?:en\/)?p\/(.+)$/);
  if (match) {
    const slug = match[1];
    const product = getProductById(slug, language);
    return product ? product.name : slug;
  }
  return val.replace(/^https?:\/\//, '');
};

const ICON_MAP: Record<string, React.ReactNode> = {
  magicbox: <FaMagic />,
  gamebox: <FaGamepad />,
  toolbox: <FaToolbox />,
  calender: <FaCalendarTimes />,
  finance: <FaDollarSign />,
  sport: <FaRunning />,
  task: <FaTasks />,
  checklist: <FaCalendarCheck />,
  f1: <FaCar />,
  motogp: <FaMotorcycle />,
  shekaste: <FaBookOpen />,
  ghazal: <FaBookReader />,
  shortlink: <FaLink />,
  buy: <FaShopify />,
  service: <FaWrench />,
  period: <FaBurn />,
  safar: <FaPlane />,
  school: <FaUniversity />,
  nerkh: <FaAngleDoubleUp />,
  health: <FaHospitalSymbol />,
  weather: <FaCloud />,
  english: <FaLanguage />,
  memory: <FaPenNib />,
  habit: <FaTasks />,
  movie: <FaVideo />,
  ai: <FaTools />,
  proxy: <FaTelegramPlane />,
};

const TITLE_MAP: Record<string, string> = {
  magicbox: 'Magic Box',
  gamebox: 'Game Box',
  toolbox: 'Tool Box',
  calender: 'Calender',
  finance: 'Finance',
  sport: 'Sport',
  task: 'Task',
  checklist: 'CheckList',
  f1: 'F1',
  motogp: 'MotoGP',
  shekaste: 'Shekaste',
  ghazal: 'ghazal',
  shortlink: 'ShortLink',
  buy: 'Buy',
  service: 'Service',
  period: 'Period',
  safar: 'Safar',
  school: 'School',
  nerkh: 'Nerkh',
  health: 'Health',
  weather: 'Weather',
  english: 'english',
  memory: 'memory',
  habit: 'habit',
  movie: 'movie',
  ai: 'AI',
  proxy: 'Proxy',
};

const humanizeKey = (key: string): string => {
  const spaced = key.replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const ListItem: React.FC<{
  icon: React.ReactNode;
  title: React.ReactNode;
  value: React.ReactNode;
  link?: string;
  skeleton?: boolean;
}> = ({ icon, title, value, link, skeleton = false }) => {
  const isInternal = link?.startsWith('/');

  if (link && !skeleton) {
    return (
      <a
        href={link}
        target={isInternal ? undefined : '_blank'}
        rel={isInternal ? undefined : 'noreferrer'}
        className="flex justify-between items-center py-1.5 px-2 rounded-xl hover:bg-base-200/60 transition-colors group cursor-pointer"
      >
        <div className="flex-grow font-medium gap-2 flex items-center text-base-content group-hover:text-primary transition-colors">
          <span className="text-primary group-hover:scale-110 transition-transform flex items-center justify-center">
            {icon}
          </span>
          <span>{title}</span>
        </div>
        <div
          className="text-sm font-normal text-right mr-2 ml-3 truncate opacity-70 group-hover:opacity-100 group-hover:text-primary transition-colors"
          style={{
            wordBreak: 'break-word',
          }}
        >
          {value}
        </div>
      </a>
    );
  }

  return (
    <div className="flex justify-between items-center py-1.5 px-2">
      <div className="flex-grow font-medium gap-2 flex items-center">
        {icon} {title}
      </div>
      <div
        className={`${
          skeleton ? 'flex-grow' : ''
        } text-sm font-normal text-right mr-2 ml-3`}
        style={{
          wordBreak: 'break-word',
        }}
      >
        {value}
      </div>
    </div>
  );
};

const ToolsCard = ({ profile, loading, tool }: Props) => {
  const { language, t, localizePath } = useLanguage();
  const renderSkeleton = () => {
    const array = [];
    for (let index = 0; index < 5; index++) {
      array.push(
        <ListItem
          key={index}
          skeleton={true}
          icon={skeleton({ widthCls: 'w-4', heightCls: 'h-4' })}
          title={skeleton({ widthCls: 'w-24', heightCls: 'h-4' })}
          value={skeleton({ widthCls: 'w-full', heightCls: 'h-4' })}
        />,
      );
    }
    return array;
  };

  const resolveItem = (key: string, itemVal: LinkItemValue | undefined) => {
    if (!itemVal) return null;
    const link = typeof itemVal === 'string' ? itemVal : itemVal.link;
    if (!link) return null;

    const customTitle =
      typeof itemVal === 'object' ? itemVal.title || itemVal.name : undefined;
    const customIcon = typeof itemVal === 'object' ? itemVal.icon : undefined;

    let product = null;
    const productMatch = link.match(/^\/(?:en\/)?p\/(.+)$/);
    if (productMatch) {
      const slug = productMatch[1];
      product = getProductById(slug, language);
    }

    const title =
      customTitle ||
      TITLE_MAP[key.toLowerCase()] ||
      (product ? product.name : humanizeKey(key));

    const value = product ? product.name : resolveDisplay(link, language);

    let iconNode: React.ReactNode = null;
    if (customIcon) {
      if (customIcon.startsWith('/') || customIcon.startsWith('http')) {
        iconNode = (
          <img
            src={customIcon}
            alt={title}
            className="w-4 h-4 object-contain rounded-sm"
          />
        );
      }
    }
    if (!iconNode && ICON_MAP[key.toLowerCase()]) {
      iconNode = ICON_MAP[key.toLowerCase()];
    }
    if (!iconNode && product?.icon) {
      iconNode = (
        <img
          src={product.icon}
          alt={title}
          className="w-4 h-4 object-contain rounded-sm"
        />
      );
    }
    if (!iconNode) {
      iconNode = <FaTools />;
    }

    return {
      key,
      title,
      value,
      link: resolveLink(link),
      icon: iconNode,
    };
  };

  return (
    <div className="card shadow-lg compact bg-base-100">
      <div className="card-body">
        <div className="mx-3">
          <h5 className="card-title">
            <span className="text-base-content opacity-70">
              {t('card.tools')}
            </span>
          </h5>
        </div>
        <div className="text-base-content text-opacity-60">
          {loading || !profile ? (
            renderSkeleton()
          ) : (
            <Fragment>
              {tool &&
                Object.entries(tool).map(([key, val]) => {
                  const item = resolveItem(key, val);
                  if (!item) return null;
                  return (
                    <ListItem
                      key={item.key}
                      icon={item.icon}
                      title={item.title}
                      value={item.value}
                      link={item.link}
                    />
                  );
                })}
              {tool && Object.keys(tool).length > 0 && (
                <div className="my-1 border-t border-base-300/60" />
              )}
              {[
                {
                  href: '/apps',
                  icon: <FaThLarge />,
                  title: t('apps.breadcrumb'),
                },
                {
                  href: '/websites',
                  icon: <FaGlobe />,
                  title: t('websites.breadcrumb'),
                },
                {
                  href: '/extensions',
                  icon: <FaPuzzlePiece />,
                  title: t('extensions.breadcrumb'),
                },
                {
                  href: '/software',
                  icon: <FaLaptop />,
                  title: t('software.breadcrumb'),
                },
                {
                  href: '/jetbrains',
                  icon: <FaPlug />,
                  title: t('jetbrains.breadcrumb'),
                },
                {
                  href: '/nuget',
                  icon: <FaCube />,
                  title: t('nuget.breadcrumb'),
                },
              ].map((catalogLink) => (
                <ListItem
                  key={catalogLink.href}
                  icon={catalogLink.icon}
                  title={catalogLink.title}
                  value={
                    <FaArrowLeft
                      aria-hidden="true"
                      className={`h-3 w-3 ${language === 'en' ? 'rotate-180' : ''}`}
                    />
                  }
                  link={localizePath(catalogLink.href)}
                />
              ))}
            </Fragment>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToolsCard;
