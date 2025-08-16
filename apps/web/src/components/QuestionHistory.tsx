import type { QuestionAnswer, ExtendedRoomState } from '@20q/types';
import { EmptyQuestionList } from './EmptyQuestionList';
import { ChatHeader } from './ChatHeader';
import { QuestionList } from './QuestionList';

type QuestionHistoryProps = {
  questionLog: QuestionAnswer[];
  currentRoom: ExtendedRoomState | null;
};

export const QuestionHistory = ({ questionLog }: QuestionHistoryProps) => {
  if (questionLog.length === 0) {
    return <EmptyQuestionList />;
  }

  return (
    <div className="flex-1 flex flex-col bg-white/5 rounded-lg backdrop-blur-sm border border-white/10 min-h-0">
      <ChatHeader questionCount={questionLog.length} />
      <QuestionList questionLog={questionLog} />
    </div>
  );
};
