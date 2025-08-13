import { ActionButtons } from './ActionButtons';
import { JoinRoomForm } from './JoinRoomForm';

type LobbyViewProps = {
  show: boolean;
  connected: boolean;
  playerName: string;
  joinCode: string;
  onPlayerNameChange: (name: string) => void;
  onJoinCodeChange: (code: string) => void;
  onCreateRoom: (hostNickname: string, avatar: string) => void;
  onJoinRoom: (avatar: string) => void;
  onPing: () => void;
};

export const LobbyView = ({ 
  show, 
  connected, 
  playerName, 
  joinCode, 
  onPlayerNameChange, 
  onJoinCodeChange, 
  onCreateRoom, 
  onJoinRoom, 
  onPing,
}: LobbyViewProps) => {
  if (!show) {
    return null;
  }

  return (
    <div className="space-y-6">
      <ActionButtons 
        connected={connected}
        onCreateRoom={onCreateRoom}
        onPing={onPing}
      />
      <JoinRoomForm
        playerName={playerName}
        joinCode={joinCode}
        connected={connected}
        onPlayerNameChange={onPlayerNameChange}
        onJoinCodeChange={onJoinCodeChange}
        onSubmit={onJoinRoom}
      />
    </div>
  );
};
