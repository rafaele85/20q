import { useState } from 'react';
import * as socketService from '../lib/socket';
import { PlayerSetup } from '../components/PlayerSetup';
import { TopNavigation } from '../components/TopNavigation';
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
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900">
      {/* Main layout with TopNavigation */}
      <div className="min-h-screen flex flex-col">
        {/* Top navigation bar */}
        <TopNavigation 
          showTitle={false}
          showLanguageSelector={true}
        />

        {/* Main content centered */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-xl mx-auto px-6">
        <div className="bg-white/10 backdrop-blur-md border border-white/30 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-white mb-2">{t('joinGame.title')}</h1>
          <p className="text-white/70 mb-8">{t('joinGame.description')}</p>

          {/* Room Code Input */}
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-400/30 rounded-lg">
            <label className="block text-blue-200 text-sm font-medium mb-2">
              {t('joinGame.roomCode')}
            </label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 bg-blue-900/30 border-2 border-blue-400/50 rounded-lg text-white placeholder-blue-300/60 focus:outline-none focus:border-blue-300 text-center text-lg font-mono tracking-widest"
              placeholder="ABCDEF"
              maxLength={6}
            />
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
              className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg shadow-md hover:shadow-lg hover:shadow-gray-500/25 hover:-translate-y-0.5 transition-all duration-300"
            >
              {t('common.back')}
            </button>
            <button
              onClick={handleJoinGame}
              disabled={!nickname.trim() || !roomCode.trim() || !selectedAvatar.trim() || isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-2xl hover:shadow-blue-500/25 transform hover:scale-105 hover:-translate-y-0.5 disabled:hover:scale-100 disabled:hover:translate-y-0 disabled:hover:shadow-lg transition-all duration-300"
            >
              {isLoading ? t('joinGame.joining') : t('joinGame.join')}
            </button>
          </div>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
};
