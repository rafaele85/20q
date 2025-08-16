import { useNavigate } from 'react-router-dom';
import { WaitingForWordGeneration } from '../components/WaitingForWordGeneration';
import { GameLayout } from '../components/GameLayout';
import { useGameSocket } from '../hooks/useGameSocket';

export const WordGenerationPage = () => {
  const navigate = useNavigate();
  
  const {
    connected,
    currentRoom,
    handleQuitGame,
  } = useGameSocket({
    onRoomUpdate: (room) => {
      // Navigate to active game when word generation is complete
      if (room.currentRound && room.processingStatus === 'idle') {
        navigate(`/room/${room.id}/game`);
      }
    },
  });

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
          <WaitingForWordGeneration />
        </div>
      </div>
    </GameLayout>
  );
};