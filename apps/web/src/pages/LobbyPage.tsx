import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import * as socketService from '../lib/socket';
import { WaitingForRoundStart } from '../components/WaitingForRoundStart';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';
import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const LobbyPage = () => {
  const { t } = useTranslation();
  const { navigateWithLanguage } = useLanguageNavigation();
  const params = useParams<{ roomId: string }>();
  
  const {
 connected, currentRoom, handleQuitGame, 
} = useGameSocket({
    onRoomUpdate: (room) => {
      // Navigate to word generation when round starts
      if (room.processingStatus === 'generating-word') {
        navigateWithLanguage(`room/${room.id}/generating`);
      } else if (room.currentRound && room.processingStatus === 'idle') {
        // Navigate to active game when round is active and ready
        navigateWithLanguage(`room/${room.id}/game`);
      }
    },
  });

  useEffect(() => {
    // Fetch room state from backend using roomId from URL
    // eslint-disable-next-line no-console
    console.log('🏠 LOBBY: useEffect triggered');
    // eslint-disable-next-line no-console
    console.log('🏠 LOBBY: params.roomId:', params.roomId);
    // eslint-disable-next-line no-console
    console.log('🏠 LOBBY: currentRoom:', currentRoom ? `${currentRoom.code} (${currentRoom.id})` : 'null');

    if (params.roomId && !currentRoom) {
      // eslint-disable-next-line no-console
      console.log('🏠 LOBBY: Fetching room state from backend for room:', params.roomId);
      socketService.fetchRoomState(params.roomId);
    }
  }, [
params.roomId,
currentRoom,
]);

  const handleStartRound = async () => {
    // eslint-disable-next-line no-console
    console.log('🚀 START ROUND: handleStartRound called');
    // eslint-disable-next-line no-console
    console.log('🚀 START ROUND: currentRoom:', currentRoom);
    
    if (!currentRoom) {
      // eslint-disable-next-line no-console
      console.error('🚀 START ROUND: No currentRoom available!');

      return;
    }

    // eslint-disable-next-line no-console
    console.log('🚀 START ROUND: Calling socketService.startRound with roomId:', currentRoom.id);
    try {
      await socketService.startRound(currentRoom.id);
      // eslint-disable-next-line no-console
      console.log('🚀 START ROUND: socketService.startRound completed successfully');
      // Navigation will happen via onRoomUpdate when round starts
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('🚀 START ROUND: Failed to start round:', error);
    }
  };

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
          <WaitingForRoundStart 
            room={currentRoom}
            onStartRound={handleStartRound}
            roomStatus={currentRoom.processingStatus}
          />
        </div>
      </div>
    </GameLayout>
  );
};
