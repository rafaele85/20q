import { PendingQuestionSpinner } from './PendingQuestionSpinner';
import { useTranslation } from '../i18n/useTranslation';

type AnswerProps = {
  answer: string;
  isCurrentUser: boolean;
};

export const Answer = ({ answer, isCurrentUser }: AnswerProps) => {
  const { t } = useTranslation();
  
  return (
    <div className={`mt-1 text-xs ${isCurrentUser ? 'text-right' : 'text-left'}`}>
      {answer === '' ? (
        <div className={`flex items-center gap-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
          <PendingQuestionSpinner />
          <span className="text-gray-400">{t('game.thinking')}</span>
        </div>
      ) : (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          answer === 'yes' ? 'bg-green-600/20 text-green-300' :
          answer === 'no' ? 'bg-red-600/20 text-red-300' :
          answer === 'unknown' ? 'bg-yellow-600/20 text-yellow-300' :
          'bg-gray-600/20 text-gray-300'
        }`}>
          {answer}
        </span>
      )}
    </div>
  );
};
