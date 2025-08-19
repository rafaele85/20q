import { useLocation, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { WaitingForRoundStart } from '../components/WaitingForRoundStart';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';
import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const LobbyPage = () => {
  const { t } = useTranslation();
  const { navigateWithLanguage } = useLanguageNavigation();
  const location = useLocation();
  const params = useParams<{ roomId: string }>();
  
  const {
 connected, currentRoom, setCurrentRoom, handleQuitGame, 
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
    // Set room from navigation state if available (for immediate display)
    const state = location.state as { room?: ExtendedRoomState };
    
    console.log('🏠 LOBBY: useEffect triggered');
    console.log('🏠 LOBBY: params.roomId:', params.roomId);
    console.log('🏠 LOBBY: currentRoom:', currentRoom ? `${currentRoom.code} (${currentRoom.id})` : 'null');
    console.log('🏠 LOBBY: state.room:', state?.room ? `${state.room.code} (${state.room.id})` : 'null');

    if (state?.room) {
      console.log('🏠 LOBBY: Setting room from navigation state');
      setCurrentRoom(state.room);
    } else if (params.roomId && !currentRoom) {
      // If we have roomId but no room state, fetch it from backend
      console.log('🏠 LOBBY: Fetching room state from backend for room:', params.roomId);
      socketService.fetchRoomState(params.roomId);
    }
  }, [
location.state,
currentRoom,
setCurrentRoom,
params.roomId,
]);

  const handleStartRound = async () => {
    console.log('🚀 START ROUND: handleStartRound called');
    console.log('🚀 START ROUND: currentRoom:', currentRoom);
    
    if (!currentRoom) {
      console.error('🚀 START ROUND: No currentRoom available!');

      return;
    }

    console.log('🚀 START ROUND: Calling socketService.startRound with roomId:', currentRoom.id);
    try {
      await socketService.startRound(currentRoom.id);
      console.log('🚀 START ROUND: socketService.startRound completed successfully');
      // Navigation will happen via onRoomUpdate when round starts
    } catch (error) {
      console.error('🚀 START ROUND: Failed to start round:', error);
    }
  };

  if (!currentRoom) {
    // Check if we have room data in navigation state
    const state = location.state as { room?: ExtendedRoomState };
    const hasRoomInState = Boolean(state?.room);
    
    return (
      <GameLayout
        currentRoom={state?.room || null}
        connected={connected}
        onQuit={handleQuitGame}
        showSidebar={hasRoomInState}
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
