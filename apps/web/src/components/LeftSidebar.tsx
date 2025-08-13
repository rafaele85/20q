import type { ExtendedRoomState } from '@20q/types';
import { PlayersList } from './PlayersList';

type LeftSidebarProps = {
  show: boolean;
  room: ExtendedRoomState | null;
};

export const LeftSidebar = ({ show, room }: LeftSidebarProps) => {
  if (!show || !room) {
    return null;
  }

  return (
    <div className="w-64 bg-black/20 backdrop-blur-sm border-r border-white/10 p-4">
      <h3 className="text-white/80 text-sm font-medium mb-4">Players</h3>
      <PlayersList room={room} />
    </div>
  );
};
