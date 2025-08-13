import type { ExtendedRoomState } from '@20q/types';
import { PlayerAvatar } from './PlayerAvatar';

type PlayersListProps = {
  room: ExtendedRoomState;
};

export const PlayersList = ({ room }: PlayersListProps) => {
  return (
    <div className="space-y-3">
      {room.players.map((player) => (
        <PlayerAvatar
          key={player.id}
          player={player}
          isCurrentTurn={room.currentRound?.turnPlayerId === player.id}
          isHost={room.hostId === player.id}
        />
      ))}
    </div>
  );
};
