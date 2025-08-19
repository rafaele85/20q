import type { QuestionAnswer, ExtendedRoomState } from '@20q/types';
import { EmptyQuestionList } from './EmptyQuestionList';
import { ChatHeader } from './ChatHeader';
import { QuestionList } from './QuestionList';

type QuestionHistoryProps = {
  questionLog: QuestionAnswer[];
  currentRoom: ExtendedRoomState | null;
  isMyTurn: boolean;
};

export const QuestionHistory = ({ questionLog, isMyTurn }: QuestionHistoryProps) => {
  if (questionLog.length === 0) {
    return <EmptyQuestionList isMyTurn={isMyTurn} />;
  }

  return (
    <div className="h-full flex flex-col bg-white/5 rounded-lg backdrop-blur-sm border border-white/10 overflow-hidden">
      <ChatHeader questionCount={questionLog.length} />
      <div className="flex-1 min-h-0 overflow-hidden">
        <QuestionList questionLog={questionLog} />
      </div>
    </div>
  );
};
