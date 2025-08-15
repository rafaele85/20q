import type { QuestionAnswer } from '@20q/types';
import { QuestionAnswerItem } from './QuestionAnswerItem';

type QuestionListProps = {
  questionLog: QuestionAnswer[];
};

export const QuestionList = ({ questionLog }: QuestionListProps) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {questionLog.slice().reverse().map((entry) => (
        <QuestionAnswerItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
};