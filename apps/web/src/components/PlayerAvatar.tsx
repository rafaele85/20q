import type { Player } from '@20q/types';
import { Avatar } from './Avatar';
import { HostBadge } from './HostBadge';
import { TurnIndicator } from './TurnIndicator';

type PlayerAvatarProps = {
  player: Player;
  isCurrentTurn: boolean;
  isHost: boolean;
};

export const PlayerAvatar = ({
 player, isCurrentTurn, isHost, 
}: PlayerAvatarProps) => {
  const baseClasses = 'bg-white/5 hover:bg-white/10';
  const containerClasses = `flex items-center space-x-3 p-2 rounded-lg transition-all ${baseClasses}`;

  return (
    <div className={containerClasses}>
      <Avatar avatar={player.avatar} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <span className="text-white font-medium truncate">{player.name}</span>
          <HostBadge show={isHost} />
        </div>
      </div>
      <TurnIndicator show={isCurrentTurn} />
    </div>
  );
};
