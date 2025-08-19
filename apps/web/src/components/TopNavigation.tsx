import { useTranslation } from '../i18n/useTranslation';
import { TopRightDropdown } from './TopRightDropdown';
import { TopLanguageSelector } from './TopLanguageSelector';

type TopNavigationProps = {
  connected?: boolean;
  userAvatar?: string | null | undefined;
  onQuit?: () => void;
  showTitle?: boolean;
  showLanguageSelector?: boolean;
};

export const TopNavigation = ({ 
  connected, 
  userAvatar, 
  onQuit, 
  showTitle = true,
  showLanguageSelector = false, 
}: TopNavigationProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-start justify-between p-6">
      {showTitle && connected !== undefined && (
        <div className="flex-1 flex flex-col items-center">
          <div className="flex items-center mb-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">{t('landing.title')}</h1>
            {connected ? (
              <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-green-500 rounded-full animate-pulse"></div>
            ) : (
              <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-red-500 rounded-full"></div>
            )}
          </div>
          <p className="text-base md:text-lg lg:text-xl text-gray-200 text-center max-w-md">
            {t('landing.challenge')}
          </p>
        </div>
      )}
      
      {!showTitle && <div className="flex-1"></div>}
      
      <div className="flex-shrink-0">
        {/* Language selector or quit button */}
        {showLanguageSelector && <TopLanguageSelector />}
        {userAvatar && onQuit && (
          <TopRightDropdown 
            show={true} 
            onQuit={onQuit}
            userAvatar={userAvatar}
          />
        )}
      </div>
    </div>
  );
};