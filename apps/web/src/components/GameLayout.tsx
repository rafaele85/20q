import type { ReactNode } from 'react';
import type { ExtendedRoomState } from '@20q/types';
import { LeftSidebar } from './LeftSidebar';
import { GameHeader } from './GameHeader';
import { MainContent } from './MainContent';

type GameLayoutProps = {
  currentRoom: ExtendedRoomState | null;
  connected: boolean;
  onQuit: () => void;
  showSidebar?: boolean;
  children: ReactNode;
};

export const GameLayout = ({ 
  currentRoom, 
  connected, 
  onQuit, 
  showSidebar = true,
  children, 
}: GameLayoutProps) => {
  return (
    <div className="h-screen bg-gradient-to-br from-blue-900 to-purple-900 overflow-hidden">
      <div className="flex h-full">
        {showSidebar && currentRoom && <LeftSidebar show={true} room={currentRoom} />}

        <div className="flex-1 flex flex-col">
          <GameHeader 
            connected={connected}
            currentRoom={currentRoom}
            onQuit={onQuit}
          />

          <MainContent>
            {children}
          </MainContent>
        </div>
      </div>
    </div>
  );
};
