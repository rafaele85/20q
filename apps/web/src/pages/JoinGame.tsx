import { useState } from 'react';
import * as socketService from '../lib/socket';
import { PlayerSetup } from '../components/PlayerSetup';
import { TopLanguageSelector } from '../components/TopLanguageSelector';
import { PageHeader } from '../components/PageHeader';
import { RoomCodeInput } from '../components/RoomCodeInput';
import { FormActionButtons } from '../components/FormActionButtons';
import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const JoinGame = () => {
  const { navigateWithLanguage } = useLanguageNavigation();
  const { t } = useTranslation();
  const [nickname, setNickname] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleJoinGame = async () => {
    if (!nickname.trim() || !roomCode.trim() || !selectedAvatar.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      const room = await socketService.joinRoom({
 roomCode: roomCode.trim(),
playerName: nickname.trim(),
avatar: selectedAvatar, 
});
      
      // Navigate to the lobby page for the joined room
      navigateWithLanguage(`room/${room.id}/lobby`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('❌ Failed to join game:', error);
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
                    title={t('joinGame.title')}
                    description={t('joinGame.description')}
                  />
                  
                  <RoomCodeInput
                    value={roomCode}
                    onChange={setRoomCode}
                  />
                  
                  <PlayerSetup
                    nickname={nickname}
                    selectedAvatar={selectedAvatar}
                    onNicknameChange={setNickname}
                    onAvatarChange={setSelectedAvatar}
                  />

                  <FormActionButtons
                    onBack={handleBack}
                    onSubmit={handleJoinGame}
                    isLoading={isLoading}
                    isDisabled={!nickname.trim() || !roomCode.trim() || !selectedAvatar.trim()}
                    submitText={t('joinGame.join')}
                    loadingText={t('joinGame.joining')}
                    submitVariant="blue"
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
