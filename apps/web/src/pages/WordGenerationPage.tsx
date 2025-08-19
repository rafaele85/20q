import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import type { ExtendedRoomState } from '@20q/types';
import { WaitingForWordGeneration } from '../components/WaitingForWordGeneration';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';
import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const WordGenerationPage = () => {
  const { t } = useTranslation();
  const { navigateWithLanguage } = useLanguageNavigation();
  const location = useLocation();
  
  const {
    connected,
    currentRoom,
    setCurrentRoom,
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
    // Set room from navigation state if available
    const state = location.state as { room?: ExtendedRoomState };

    if (state?.room) {
      setCurrentRoom(state.room);
    }
  }, [location.state, setCurrentRoom]);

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
          <WaitingForWordGeneration />
        </div>
      </div>
    </GameLayout>
  );
};
