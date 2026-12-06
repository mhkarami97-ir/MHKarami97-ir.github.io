import { Fragment } from 'react';
import LazyImage from '../lazy-image';
import { ga, skeleton } from '../../utils';
import { SanitizedExternalProject } from '../../interfaces/sanitized-config';

const ExternalProjectCard = ({
  externalProjects,
  loading,
  googleAnalyticId,
}: {
  externalProjects: SanitizedExternalProject[];
  header: string;
  loading: boolean;
  googleAnalyticId?: string;
}) => {
  const renderSkeleton = () => {
    const array = [];
    for (let index = 0; index < externalProjects.length; index++) {
      array.push(
        <div className="card shadow-lg compact bg-base-100" key={index}>
          <div className="p-3 h-full w-full">
            <div className="flex items-center flex-col">
              <div className="w-full">
                <div className="flex items-start px-4">
                  <div className="w-full">
                    <h2>
                      {skeleton({
                        widthCls: 'w-32',
                        heightCls: 'h-8',
                        className: 'mb-2 mx-auto',
                      })}
                    </h2>
                    <div className="avatar w-full h-full">
                      <div className="w-24 h-24 mask mask-squircle mx-auto">
                        {skeleton({
                          widthCls: 'w-full',
                          heightCls: 'h-full',
                          shape: '',
                        })}
                      </div>
                    </div>
                    <div className="mt-2">
                      {skeleton({
                        widthCls: 'w-full',
                        heightCls: 'h-4',
                        className: 'mx-auto',
                      })}
                    </div>
                    <div className="mt-2 flex items-center flex-wrap justify-center">
                      {skeleton({
                        widthCls: 'w-full',
                        heightCls: 'h-4',
                        className: 'mx-auto',
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>,
      );
    }

    return array;
  };

  const renderExternalProjects = () => {
    return externalProjects.map((item, index) => {
      const isInternal = item.link.startsWith('/');
      return (
        <a
          className="card shadow-lg compact bg-base-100 cursor-pointer"
          key={index}
          href={item.link}
          target={isInternal ? undefined : '_blank'}
          rel={isInternal ? undefined : 'noreferrer'}
          onClick={(e) => {
            try {
              if (googleAnalyticId) {
                ga.event('Click External Project', {
                  post: item.title,
                });
              }
            } catch (error) {
              console.error(error);
            }

            if (!isInternal) {
              e.preventDefault();
              window?.open(item.link, '_blank');
            }
          }}
        >
          <div className="p-3 h-full w-full">
            <div className="flex items-center flex-col">
              <div className="w-full">
                <div className="px-4">
                  <div className="text-center w-full">
                    <h2 className="font-medium text-center opacity-60 mb-2">
                      {item.title}
                    </h2>
                    {item.imageUrl && (
                      <div className="avatar opacity-90">
                        <div className="w-24 h-24 mask mask-squircle">
                          <LazyImage
                            src={item.imageUrl}
                            alt={'thumbnail'}
                            placeholder={skeleton({
                              widthCls: 'w-full',
                              heightCls: 'h-full',
                              shape: '',
                            })}
                          />
                        </div>
                      </div>
                    )}
                    <p className="mt-2 text-base-content text-opacity-60 text-sm text-center">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a>
      );
    });
  };

  return (
    <Fragment>
      <div className="col-span-1 lg:col-span-2">
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2">
            <div className="card compact bg-base-100 shadow bg-opacity-40">
              <div className="card-body rtl">
                <div className="mx-3 flex items-center justify-between mb-2"></div>
                <div className="col-span-2">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
                    {loading ? renderSkeleton() : renderExternalProjects()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ExternalProjectCard;
