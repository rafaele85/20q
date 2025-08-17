import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { WaitingForRoundStart } from '../components/WaitingForRoundStart';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';

export const LobbyPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const {
 connected, currentRoom, setCurrentRoom, handleQuitGame, 
} = useGameSocket({
    onRoomUpdate: (room) => {
      // Navigate to word generation when round starts
      if (room.processingStatus === 'generating-word') {
        navigate(`/room/${room.id}/generating`, { state: { room } });
      }
      // Navigate to active game when round is active and ready
      else if (room.currentRound && room.processingStatus === 'idle') {
        navigate(`/room/${room.id}/game`, { state: { room } });
      }
    },
  });

  useEffect(() => {
    // Set room from navigation state if available
    const state = location.state as { room?: ExtendedRoomState };

    if (state?.room && !currentRoom) {
      setCurrentRoom(state.room);
    }
  }, [
location.state,
currentRoom,
setCurrentRoom,
]);

  const handleStartRound = async () => {
    if (!currentRoom) {
      return;
    }

    try {
      await socketService.startRound(currentRoom.id);
      // Navigation will happen via onRoomUpdate when round starts
    } catch (error) {
      console.error('Failed to start round:', error);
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
          <div className="text-white text-xl">Loading room...</div>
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
