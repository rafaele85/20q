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
    <div ref={scrollRef} className="h-full overflow-y-scroll p-4 space-y-3" style={{ maxHeight: '400px' }}>
      {questionLog.map((entry) => (
        <QuestionAnswerItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
};
