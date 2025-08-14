import type { QuestionAnswer } from '@20q/types';
import { PendingQuestionSpinner } from './PendingQuestionSpinner';

type QuestionHistoryProps = {
  questionLog: QuestionAnswer[];
};

export const QuestionHistory = ({ questionLog }: QuestionHistoryProps) => {
  if (questionLog.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 p-2 bg-gray-900 bg-opacity-50 rounded max-h-32 overflow-y-auto">
      <p className="text-white text-xs font-semibold mb-2">Question History:</p>
      <div className="space-y-1">
        {questionLog.slice().reverse().map((entry) => (
          <div key={entry.id} className="text-xs text-gray-200">
            <span className="font-medium">{entry.playerName}:</span>{' '}
            <span className="text-blue-200">{entry.question}</span>{' '}
            {entry.answer === '' ? (
              <PendingQuestionSpinner />
            ) : (
              <span className="text-green-200 font-semibold">→ {entry.answer}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
