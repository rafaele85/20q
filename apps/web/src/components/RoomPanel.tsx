import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { QuestionForm } from './QuestionForm';
import { QuestionHistory } from './QuestionHistory';

type RoomPanelProps = {
  show: boolean;
  room: ExtendedRoomState | null;
  question: string;
  onQuestionChange: (value: string) => void;
  onQuestionSubmit: () => void;
  onStartRound: () => void;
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
  isMyTurn,
  validationError,
  roomStatus,
}: RoomPanelProps) => {
  if (!show || !room) {
    return null;
  }

  const isHost = room.hostId === socketService.getSocket()?.id;
  const isRoundActive = room.currentRound !== null;
  const canStartRound = isHost && !isRoundActive && room.players.length > 0 && roomStatus === 'idle';

  // JSX variables for cleaner conditional rendering

  const gameView = isRoundActive && (
    <div className="flex flex-col flex-1 space-y-4">
      {room.currentRound && (
        <QuestionHistory questionLog={room.currentRound.questionLog} currentRoom={room} />
      )}
      
      {isMyTurn() && roomStatus !== 'processing-question' && (
        <div className="flex-shrink-0 p-4 bg-green-600/20 border border-green-400/30 rounded-lg">
          <QuestionForm
            question={question}
            onQuestionChange={onQuestionChange}
            onSubmit={onQuestionSubmit}
            disabled={!question.trim()}
            validationError={validationError}
            isProcessing={false}
          />
        </div>
      )}
    </div>
  );

  const lobbyView = !isRoundActive && (
    <div className="flex-1 flex items-center justify-center">
      {canStartRound ? (
        <button
          onClick={onStartRound}
          className="w-1/2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-6 px-8 rounded-lg transition-colors shadow-lg text-xl"
        >
          🎯 Start Round
        </button>
      ) : !isHost && !isRoundActive ? (
        <div className="text-center">
          <div className="text-blue-200 text-sm font-medium mb-2">
            ⏳ Waiting for host to start the game
          </div>
          <div className="text-blue-300/60 text-xs">
            {room.players.find((p) => p.id === room.hostId)?.name || 'Host'} will start the round when ready
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col flex-1 space-y-3">
      <div className="flex-1 flex flex-col">
        {roomStatus === 'generating-word' && (
          <div className="flex-shrink-0 p-4 bg-orange-600/20 border border-orange-400/30 rounded-lg text-center">
            <div className="flex items-center justify-center text-orange-200 text-sm font-medium">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-400 mr-2"></div>
              🎲 Generating secret word...
            </div>
          </div>
        )}
        {gameView}
      </div>
      {lobbyView}
    </div>
  );
};
