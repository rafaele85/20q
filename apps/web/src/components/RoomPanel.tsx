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
  const canStartRound = isHost && !isRoundActive && room.players.length > 0 && roomStatus === 'idle';

  // JSX variables for cleaner conditional rendering
  const roomInfo = (
    <p className="text-white text-sm mb-2">Room: {room.code}</p>
  );

  const playerCount = (
    <p className="text-white text-sm">
      Players: {room.players.length}/{room.settings.maxPlayers}
    </p>
  );

  const gameView = isRoundActive && (
    <div className="mt-4 space-y-4">
      {room.currentRound?.turnPlayerId && (
        <div className="text-center p-3 bg-gradient-to-r from-purple-600/30 to-blue-600/30 border border-purple-400/20 rounded-lg">
          <p className="text-purple-200 text-sm font-medium">
            🎯 Current turn: {getCurrentTurnPlayerName()}
          </p>
        </div>
      )}
      
      {roomStatus === 'processing-question' ? (
        <div className="p-4 bg-yellow-600/20 border border-yellow-400/30 rounded-lg text-center">
          <div className="flex items-center justify-center text-yellow-200 text-sm font-medium">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-400 mr-2"></div>
            Processing question...
          </div>
        </div>
      ) : (
        isMyTurn() && (
          <div className="p-4 bg-green-600/20 border border-green-400/30 rounded-lg">
            <QuestionForm
              question={question}
              onQuestionChange={onQuestionChange}
              onSubmit={onQuestionSubmit}
              disabled={!question.trim()}
              validationError={validationError}
              isProcessing={false}
            />
          </div>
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
        {roomStatus === 'generating-word' && (
          <div className="mt-4 p-4 bg-orange-600/20 border border-orange-400/30 rounded-lg text-center">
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
