import { useTranslation } from '../i18n/useTranslation';

type EmptyQuestionListProps = {
  isMyTurn: boolean;
};

export const EmptyQuestionList = ({ isMyTurn }: EmptyQuestionListProps) => {
  const { t } = useTranslation();
  
  return (
    <div className="h-full flex flex-col bg-white/5 rounded-lg backdrop-blur-sm border border-white/10 p-4">
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-400 text-sm text-center">
          {t('game.noQuestions')}<br />
          {isMyTurn ? t('game.startConversation') : t('game.waitForTurn')}
        </p>
      </div>
    </div>
  );
};
