import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { PlayerList } from './PlayerList';
import { QuestionForm } from './QuestionForm';
import { QuestionHistory } from './QuestionHistory';

type RoomPanelProps = {
  show: boolean;
  room: ExtendedRoomState | null;
  question: string;
  onQuestionChange: (value: string) => void;
  onQuestionSubmit: () => void;
  onStartRound: () => void;
  getCurrentTurnPlayerName: () => string;
  isMyTurn: () => boolean;
  validationError: { error: string; issues: string[] } | null;
  roomStatus: 'idle' | 'generating-word' | 'processing-question';
};

export const RoomPanel = ({ 
  show,
  room, 
  question,
  onQuestionChange, 
  onQuestionSubmit, 
  onStartRound, 
  getCurrentTurnPlayerName, 
  isMyTurn,
  validationError,
  roomStatus,
}: RoomPanelProps) => {
  if (!show || !room) {
    return null;
  }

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
      {roomStatus === 'processing-question' ? (
        <div className="mt-3 p-3 bg-blue-600 bg-opacity-50 rounded text-center">
          <div className="flex items-center justify-center text-white text-sm">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Processing question...
          </div>
        </div>
      ) : (
        isMyTurn() && (
          <QuestionForm
            question={question}
            onQuestionChange={onQuestionChange}
            onSubmit={onQuestionSubmit}
            disabled={!question.trim()}
            validationError={validationError}
            isProcessing={false}
          />
        )
      )}
      {room.currentRound && (
        <QuestionHistory questionLog={room.currentRound.questionLog} />
      )}
    </div>
  );

  const lobbyView = !isRoundActive && (
    <>
      <PlayerList players={room.players} />
      {canStartRound ? (
        <button
          onClick={onStartRound}
          disabled={roomStatus === 'generating-word'}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors mt-4 shadow-lg"
        >
          🎯 Start Round
        </button>
      ) : !isHost && !isRoundActive ? (
        <div className="mt-4 p-4 bg-blue-500/20 border border-blue-400/30 rounded-lg text-center">
          <div className="text-blue-200 text-sm font-medium mb-2">
            ⏳ Waiting for host to start the game
          </div>
          <div className="text-blue-300/60 text-xs">
            {room.players.find((p) => p.id === room.hostId)?.name || 'Host'} will start the round when ready
          </div>
        </div>
      ) : null}
    </>
  );

  return (
    <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 space-y-3">
      <div>
        {roomInfo}
        {playerCount}
        {roundStatus}
        {roomStatus === 'generating-word' && (
          <div className="mt-3 p-3 bg-orange-600 bg-opacity-50 rounded text-center">
            <div className="flex items-center justify-center text-white text-sm">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Generating secret word...
            </div>
          </div>
        )}
      </div>
      {lobbyView}
    </div>
  );
};
