import type { ExtendedRoomState } from '@20q/types';
import { socketService } from '../lib/socket';
import PlayerList from './PlayerList';
import QuestionForm from './QuestionForm';
import QuestionHistory from './QuestionHistory';

type RoomPanelProps = {
  room: ExtendedRoomState;
  question: string;
  onQuestionChange: (value: string) => void;
  onQuestionSubmit: () => void;
  onStartRound: () => void;
  getCurrentTurnPlayerName: () => string;
  isMyTurn: () => boolean;
  validationError: { error: string; issues: string[] } | null;
};

const RoomPanel = ({ 
  room, 
  question,
  onQuestionChange, 
  onQuestionSubmit, 
  onStartRound, 
  getCurrentTurnPlayerName, 
  isMyTurn,
  validationError,
}: RoomPanelProps) => {
  const isHost = room.hostId === socketService.getSocket()?.id;
  const isRoundActive = room.currentRound !== null;
  const canStartRound = isHost && !isRoundActive && room.players.length > 0;

  // JSX variables for cleaner conditional rendering
  const roomInfo = (
    <p className="text-white text-sm mb-2">Room: {room.code}</p>
  );

  const playerCount = (
    <p className="text-white text-sm">
      Players: {room.players.length}/{room.settings.maxPlayers}
    </p>
  );

  const roundStatus = isRoundActive && (
    <div className="mt-2 p-2 bg-blue-600 bg-opacity-50 rounded">
      <p className="text-white text-sm font-semibold">Round Active</p>
      {room.currentRound?.turnPlayerId && (
        <p className="text-white text-xs">
          Current turn: {getCurrentTurnPlayerName()}
        </p>
      )}
      {isMyTurn() && (
        <QuestionForm
          question={question}
          onQuestionChange={onQuestionChange}
          onSubmit={onQuestionSubmit}
          disabled={!question.trim()}
          validationError={validationError}
        />
      )}
      {room.currentRound && (
        <QuestionHistory questionLog={room.currentRound.questionLog} />
      )}
    </div>
  );

  const lobbyView = !isRoundActive && (
    <>
      <PlayerList players={room.players} />
      {canStartRound && (
        <button
          onClick={onStartRound}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors mt-3"
        >
          Start Round
        </button>
      )}
    </>
  );

  return (
    <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 space-y-3">
      <div>
        {roomInfo}
        {playerCount}
        {roundStatus}
      </div>
      {lobbyView}
    </div>
  );
};

export default RoomPanel;
