import { useState } from 'react';
import * as socketService from '../lib/socket';
import { PlayerSetup } from '../components/PlayerSetup';
import { TopNavigation } from '../components/TopNavigation';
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
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900">
      {/* Page container with max-width constraint */}
      <div className="min-h-screen max-w-[1200px] mx-auto">
        {/* Top navigation bar */}
        <TopNavigation 
          showTitle={false}
          showLanguageSelector={true}
        />

        {/* 12-column grid with 24px gutters */}
        <div className="grid grid-cols-12 gap-6 px-6 py-8">
          {/* Centered form in middle columns */}
          <div className="col-span-12 lg:col-start-3 lg:col-span-8 xl:col-start-4 xl:col-span-6">
            <div className="w-full max-w-[640px] mx-auto">
              <div className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-xl p-8 shadow-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-white mb-2 text-center">{t('newGame.title')}</h1>
          <p className="text-white/70 mb-5 text-center">{t('newGame.description')}</p>

          {/* Game Settings */}
          <div className="mb-6">
            <label className="block text-white/80 text-sm font-medium mb-4">
              {t('newGame.gameSettings')}
            </label>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white/70">{t('newGame.questionLimit')}</span>
                <span className="text-white">20</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white/70">{t('newGame.difficulty')}</span>
                <span className="text-white">{t('newGame.medium')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">{t('newGame.roomType')}</span>
                <span className="text-white">{t('newGame.private')}</span>
              </div>
            </div>
          </div>

          <PlayerSetup
            nickname={nickname}
            selectedAvatar={selectedAvatar}
            onNicknameChange={setNickname}
            onAvatarChange={setSelectedAvatar}
          />

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="bg-gray-600 hover:bg-gray-700 focus:bg-gray-700 text-white font-medium py-2 px-4 rounded-xl shadow-md hover:shadow-lg hover:shadow-gray-500/25 focus:shadow-lg focus:shadow-gray-500/25 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-gray-400/50 transition-all duration-300"
            >
              {t('common.back')}
            </button>
            <button
              onClick={handleCreateGame}
              disabled={!nickname.trim() || !selectedAvatar.trim() || isLoading}
              className="flex-1 bg-green-600 hover:bg-green-700 focus:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-green-500/25 focus:shadow-2xl focus:shadow-green-500/25 transform hover:scale-105 hover:-translate-y-0.5 focus:scale-105 focus:-translate-y-0.5 disabled:hover:scale-100 disabled:hover:translate-y-0 disabled:hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-green-400/50 disabled:focus:ring-0 transition-all duration-300"
            >
              {isLoading ? t('newGame.creating') : t('newGame.createGame')}
            </button>
          </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
