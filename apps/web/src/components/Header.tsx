import { useTranslation } from '../i18n/useTranslation';

type HeaderProps = {
  connected: boolean;
};

export const Header = ({ connected }: HeaderProps) => {
  const { t } = useTranslation();
  
  return (
    <>
      <div className="flex items-center justify-center mb-8">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white">
          {t('landing.title')} Game
        </h1>
        {connected ? (
          <div className="ml-3 md:ml-4 w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full animate-pulse"></div>
        ) : (
          <div className="ml-3 md:ml-4 w-3 h-3 md:w-4 md:h-4 bg-red-500 rounded-full"></div>
        )}
      </div>
      <p className="text-lg md:text-xl lg:text-2xl text-gray-200 mb-8 text-center max-w-2xl mx-auto">
        {t('landing.challenge')}
      </p>
    </>
  );
};
