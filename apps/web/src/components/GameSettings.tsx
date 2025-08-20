import { useTranslation } from '../i18n/useTranslation';

export const GameSettings = () => {
  const { t } = useTranslation();

  return (
    <div className="mb-6">
      <label className="block text-white/80 text-sm font-medium mb-4">
        {t('newGame.gameSettings')}
      </label>
      <div className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-white/70">{t('newGame.questionLimit')}</span>
          <span className="text-white">20</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-white/70">{t('newGame.difficulty')}</span>
          <span className="text-white">{t('newGame.medium')}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white/70">{t('newGame.roomType')}</span>
          <span className="text-white">{t('newGame.private')}</span>
        </div>
      </div>
    </div>
  );
};