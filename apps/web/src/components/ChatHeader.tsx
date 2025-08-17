import { useTranslation } from '../i18n/useTranslation';

type ChatHeaderProps = {
  questionCount: number;
};

export const ChatHeader = ({ questionCount }: ChatHeaderProps) => {
  const { t } = useTranslation();
  
  return (
    <div className="px-4 py-3 border-b border-white/10">
      <p className="text-white text-sm font-medium">{t('game.questionHistory')}</p>
      <p className="text-gray-400 text-xs">{questionCount} {t('game.questionsAsked')}</p>
    </div>
  );
};
