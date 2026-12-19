import { Fragment } from 'react';
import { FaTelegram } from 'react-icons/fa';
import { skeleton, normalizeTelegramIdentifier } from '../../utils';
import { getProductById } from '../../data/products-en';
import { useLanguage } from '../../i18n';

type Props = {
  header: string;
  items: Array<{
    name: string;
    id: string;
  }>;
  loading: boolean;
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
        <span className="text-primary flex items-center justify-center">
          {icon}
        </span>
        <span>{title}</span>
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

const HEADER_KEYS: Record<string, string> = {
  'telegram bots': 'card.telegramBots',
  'telegram channels': 'card.telegramChannels',
};

const TelegramListCard = ({ header, items, loading }: Props) => {
  const { language, localizePath, t } = useLanguage();
  const headerKey = HEADER_KEYS[header.trim().toLowerCase()];
  const displayHeader = headerKey ? t(headerKey) : header;

  const renderSkeleton = () => {
    return Array.from({ length: 4 }, (_, index) => (
      <ListItem
        key={index}
        skeleton={true}
        icon={skeleton({ widthCls: 'w-4', heightCls: 'h-4' })}
        title={skeleton({ widthCls: 'w-24', heightCls: 'h-4' })}
        value={skeleton({ widthCls: 'w-full', heightCls: 'h-4' })}
      />
    ));
  };

  const renderItems = () => {
    return items.map((item, index) => {
      const telegramId = normalizeTelegramIdentifier(item.id);
      const product = getProductById(telegramId, language);
      const link = product
        ? localizePath(`/p/${telegramId}`)
        : `https://t.me/${telegramId}`;

      return (
        <ListItem
          key={`${telegramId}-${index}`}
          icon={<FaTelegram />}
          title={item.name}
          value={`@${telegramId}`}
          link={link}
        />
      );
    });
  };

  return (
    <Fragment>
      <div className="card shadow-lg compact bg-base-100">
        <div className="card-body">
          <div className="mx-3">
            <h5 className="card-title">
              <span className="text-base-content opacity-70">
                {displayHeader}
              </span>
            </h5>
          </div>
          <div className="text-base-content text-opacity-60">
            {loading ? renderSkeleton() : renderItems()}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default TelegramListCard;
