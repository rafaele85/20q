import { useState } from 'react';
import * as socketService from '../lib/socket';
import { PlayerSetup } from '../components/PlayerSetup';
import { TopLanguageSelector } from '../components/TopLanguageSelector';
import { PageHeader } from '../components/PageHeader';
import { GameSettings } from '../components/GameSettings';
import { FormActionButtons } from '../components/FormActionButtons';
import { useLanguageNavigation, useCurrentLanguage } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const NewGame = () => {
  const { navigateWithLanguage } = useLanguageNavigation();
  const currentLanguage = useCurrentLanguage();
  const { t } = useTranslation();
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateGame = async () => {
    if (!nickname.trim() || !selectedAvatar.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      const room = await socketService.createRoom({
 hostNickname: nickname.trim(),
avatar: selectedAvatar,
language: currentLanguage, 
});
      
      // Navigate to the lobby page for the created room
      // eslint-disable-next-line no-console
      console.log('🧭 NAVIGATION: NewGame -> Lobby, room:', room.code, room.id);
      navigateWithLanguage(`room/${room.id}/lobby`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to create game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigateWithLanguage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex flex-col items-start">
      {/* Single row: Language selector on right, main form centered */}
      <div className="w-full max-w-[1200px] mx-auto flex justify-between items-start p-6">
        {/* Main form - left/center aligned */}
        <div className="flex-1 grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-start-3 lg:col-span-8 xl:col-start-4 xl:col-span-6">
            <div className="w-full max-w-[640px] mx-auto">
              <div className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-xl p-8 shadow-2xl">
                <div className="space-y-6">
                  <PageHeader 
                    title={t('newGame.title')}
                    description={t('newGame.description')}
                  />
                  
                  <GameSettings />
                  
                  <PlayerSetup
                    nickname={nickname}
                    selectedAvatar={selectedAvatar}
                    onNicknameChange={setNickname}
                    onAvatarChange={setSelectedAvatar}
                  />

                  <FormActionButtons
                    onBack={handleBack}
                    onSubmit={handleCreateGame}
                    isLoading={isLoading}
                    isDisabled={!nickname.trim() || !selectedAvatar.trim()}
                    submitText={t('newGame.createGame')}
                    loadingText={t('newGame.creating')}
                    submitVariant="green"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Top navigation - right aligned */}
        <div className="flex-shrink-0">
          <TopLanguageSelector />
        </div>
      </div>
    </div>
  );
};
