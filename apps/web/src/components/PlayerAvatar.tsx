import type { Player } from '@20q/types';
import { AvatarPlaceholder } from './AvatarPlaceholder';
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
  const activeClasses = 'bg-orange-500/20 border border-orange-400/50';
  const inactiveClasses = 'bg-white/5 hover:bg-white/10';
  const containerClasses = `flex items-center space-x-3 p-2 rounded-lg transition-all ${
    isCurrentTurn ? activeClasses : inactiveClasses
  }`;

  return (
    <div className={containerClasses}>
      <AvatarPlaceholder />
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
