import type { ExtendedRoomState } from '@20q/types';
import { WaitingForRoundStart } from './WaitingForRoundStart';
import { WaitingForWordGeneration } from './WaitingForWordGeneration';
import { ActiveRound } from './ActiveRound';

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

  const isRoundActive = room.currentRound !== null;

  // Determine which state to show
  if (!isRoundActive) {
    // State 1: Lobby - Round not started
    return (
      <div className="flex flex-col flex-1 space-y-3 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <WaitingForRoundStart 
            room={room}
            onStartRound={onStartRound}
            roomStatus={roomStatus}
          />
        </div>
      </div>
    );
  }

  if (isRoundActive && roomStatus === 'generating-word') {
    // State 2: Word Generation - Round started but word being generated
    return (
      <div className="flex flex-col flex-1 space-y-3 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <WaitingForWordGeneration />
        </div>
      </div>
    );
  }

  // State 3: Active Game - Round started and word generated
  return (
    <div className="flex flex-col flex-1 space-y-3 min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        <ActiveRound
          room={room}
          question={question}
          onQuestionChange={onQuestionChange}
          onQuestionSubmit={onQuestionSubmit}
          isMyTurn={isMyTurn}
          validationError={validationError}
          roomStatus={roomStatus}
        />
      </div>
    </div>
  );
};
