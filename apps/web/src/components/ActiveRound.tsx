import type { ExtendedRoomState } from '@20q/types';
import { QuestionForm } from './QuestionForm';
import { QuestionHistory } from './QuestionHistory';

type ActiveRoundProps = {
  room: ExtendedRoomState;
  question: string;
  onQuestionChange: (value: string) => void;
  onQuestionSubmit: () => void;
  isMyTurn: () => boolean;
  validationError: { error: string; issues: string[] } | null;
  roomStatus: 'idle' | 'generating-word' | 'processing-question';
};

export const ActiveRound = ({ 
  room,
  question,
  onQuestionChange,
  onQuestionSubmit,
  isMyTurn,
  validationError,
  roomStatus,
}: ActiveRoundProps) => {
  return (
    <div className="flex flex-col h-full">
      {/* Question History - scrollable area that takes remaining space */}
      {room.currentRound && (
        <div className="flex-1 mb-4 min-h-0">
          <QuestionHistory questionLog={room.currentRound.questionLog} currentRoom={room} isMyTurn={isMyTurn()} />
        </div>
      )}
      
      {/* Question Input - fixed at bottom */}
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
};
