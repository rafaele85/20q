import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { WaitingForWordGeneration } from '../components/WaitingForWordGeneration';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';
import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';
import * as socketService from '../lib/socket';

export const WordGenerationPage = () => {
  const { t } = useTranslation();
  const { navigateWithLanguage } = useLanguageNavigation();
  const params = useParams<{ roomId: string }>();
  
  const {
    connected,
    currentRoom,
    handleQuitGame,
  } = useGameSocket({
    onRoomUpdate: (room) => {
      // Navigate to active game when word generation is complete
      if (room.currentRound && room.processingStatus === 'idle') {
        navigateWithLanguage(`room/${room.id}/game`);
      }
    },
  });

  useEffect(() => {
    // Fetch room state from backend using roomId from URL
    if (params.roomId && !currentRoom) {
      socketService.fetchRoomState(params.roomId);
    }
  }, [params.roomId, currentRoom]);

  if (!currentRoom) {
    return (
      <GameLayout
        currentRoom={null}
        connected={connected}
        onQuit={handleQuitGame}
        showSidebar={false}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white text-xl">{t('lobby.loadingRoom')}</div>
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout
      currentRoom={currentRoom}
      connected={connected}
      onQuit={handleQuitGame}
      showSidebar={true}
    >
      <div className="flex flex-col flex-1 space-y-3 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <WaitingForWordGeneration />
        </div>
      </div>
    </GameLayout>
  );
};
