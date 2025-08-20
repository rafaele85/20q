import { useTranslation } from '../i18n/useTranslation';

export const GameSettings = () => {
  const { t } = useTranslation();

  return (
    <div>
      <label className="block font-sans text-sm font-medium text-white/80 mb-4 leading-normal">
        {t('newGame.gameSettings')}
      </label>
      <div className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-sans text-sm text-white/70 leading-normal">{t('newGame.questionLimit')}</span>
          <span className="font-sans text-sm text-white font-medium leading-normal">20</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="font-sans text-sm text-white/70 leading-normal">{t('newGame.difficulty')}</span>
          <span className="font-sans text-sm text-white font-medium leading-normal">{t('newGame.medium')}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-sans text-sm text-white/70 leading-normal">{t('newGame.roomType')}</span>
          <span className="font-sans text-sm text-white font-medium leading-normal">{t('newGame.private')}</span>
        </div>
      </div>
    </div>
  );
};