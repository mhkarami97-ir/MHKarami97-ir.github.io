import { skeleton } from '../../utils';
import LanguageSwitcher from '../language-switcher';

const Footer = ({
  content,
  loading,
}: {
  content: string | null;
  loading: boolean;
}) => {
  return (
    <div className="card-body items-center gap-3">
      {content ? (
        loading ? (
          skeleton({ widthCls: 'w-52', heightCls: 'h-6' })
        ) : (
          <div dangerouslySetInnerHTML={{ __html: content }} />
        )
      ) : null}
      <LanguageSwitcher />
    </div>
  );
};

export default Footer;
