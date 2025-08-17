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
    if (!scrollRef.current) {
      return;
    }

    // Use setTimeout to ensure DOM is updated before scrolling
    const timeoutId = setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }, 50); // eslint-disable-line no-magic-numbers -- Auto-scroll delay for DOM update

    // Cleanup timeout on unmount or dependency change
    return () => {
      clearTimeout(timeoutId);
    };
  }, [questionLog.length, questionLog]);

  return (
    <div 
      ref={scrollRef} 
      className="h-full overflow-y-scroll p-4 space-y-3 scrollbar-auto-hide" 
      style={{ maxHeight: '400px' }}
    >
      {questionLog.map((entry) => (
        <QuestionAnswerItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
};
