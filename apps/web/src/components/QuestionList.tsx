import { useEffect, useRef } from 'react';
import type { QuestionAnswer } from '@20q/types';
import { QuestionAnswerItem } from './QuestionAnswerItem';

type QuestionListProps = {
  questionLog: QuestionAnswer[];
};

export const QuestionList = ({ questionLog }: QuestionListProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new questions are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [questionLog.length]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
      {questionLog.map((entry) => (
        <QuestionAnswerItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
};
