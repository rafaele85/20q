import type { ExtendedRoomState } from '@20q/types';
import { TopRightDropdown } from './TopRightDropdown';
import { TopLanguageSelector } from './TopLanguageSelector';
import * as userService from '../services/userService';
import { useTranslation } from '../i18n/useTranslation';

type GameHeaderProps = {
  connected: boolean;
  currentRoom: ExtendedRoomState | null;
  onQuit: () => void;
};

export const GameHeader = ({
  connected,
  currentRoom,
  onQuit,
}: GameHeaderProps) => {
  const { t } = useTranslation();
  const userAvatar = currentRoom ? userService.getCurrentUserAvatar(currentRoom) : undefined;
  
  return (
    <div className="flex items-start justify-between p-6">
      {/* Left spacer for symmetry */}
      <div className="w-32"></div>
      
      {/* Center title area */}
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
      
      {/* Right controls area */}
      <div className="flex items-start gap-3">
        <TopLanguageSelector />
        {currentRoom && userAvatar ? (
          <TopRightDropdown 
            show={true} 
            onQuit={onQuit}
            userAvatar={userAvatar}
          />
        ) : (
          <button
            onClick={onQuit}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white shadow-md hover:shadow-lg hover:shadow-white/20 transform hover:scale-105 hover:-translate-y-0.5 transition-all duration-300"
            title={t('common.quit')}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
