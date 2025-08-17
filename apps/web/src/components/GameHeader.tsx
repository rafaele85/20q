import type { ExtendedRoomState } from '@20q/types';
import { TopRightDropdown } from './TopRightDropdown';
import * as userService from '../services/userService';

type GameHeaderProps = {
  connected: boolean;
  currentRoom: ExtendedRoomState | null;
  onQuit: () => void;
};

export const GameHeader = ({
  connected,
  currentRoom,
  onQuit,
}: GameHeaderProps) => {
  const userAvatar = currentRoom ? userService.getCurrentUserAvatar(currentRoom) : undefined;
  
  return (
    <div className="relative flex justify-between items-start p-6">
      <div className="flex-1 flex flex-col items-center">
        <div className="flex items-center mb-2">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">20Q Game</h1>
          {connected ? (
            <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-green-500 rounded-full animate-pulse"></div>
          ) : (
            <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-red-500 rounded-full"></div>
          )}
        </div>
        <p className="text-base md:text-lg lg:text-xl text-gray-200 text-center max-w-md">
          Challenge the AI Game Master with yes/no questions
        </p>
      </div>
      <div className="absolute top-6 right-6">
        {currentRoom && userAvatar ? (
          <TopRightDropdown 
            show={true} 
            onQuit={onQuit}
            userAvatar={userAvatar}
          />
        ) : (
          <button
            onClick={onQuit}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors"
            title="Quit Game"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
