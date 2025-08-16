import type { ExtendedRoomState } from '@20q/types';
import { PlayerAvatar } from './PlayerAvatar';
import * as socketService from '../lib/socket';

type PlayersListProps = {
  room: ExtendedRoomState;
};

export const PlayersList = ({ room }: PlayersListProps) => {
  const currentUserId = socketService.getSocket()?.id;
  
  const sortedPlayers = [...room.players].sort((a, b) => {
    if (a.id === currentUserId) {
return -1;
}

    if (b.id === currentUserId) {
return 1;
}

    return 0;
  });

  return (
    <div className="space-y-3">
      {sortedPlayers.map((player) => {
        const isCurrentUser = player.id === currentUserId;

        return (
          <div key={player.id} className={isCurrentUser ? 'bg-blue-500/10 border border-blue-400/30 rounded-lg p-1' : ''}>
            <PlayerAvatar
              player={player}
              isCurrentTurn={room.currentRound?.turnPlayerId === player.id}
              isHost={room.hostId === player.id}
            />
          </div>
        );
      })}
    </div>
  );
};
