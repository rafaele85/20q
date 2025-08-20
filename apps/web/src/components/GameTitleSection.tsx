import { useTranslation } from '../i18n/useTranslation';

export const GameTitleSection = () => {
  const { t } = useTranslation();

  return (
    <>
      {/* Game Title */}
      <div className="mb-8">
        <h1 className="font-display text-8xl font-black text-white tracking-tight">
          {t('landing.title')}
        </h1>
      </div>
      
      {/* Game Description */}
      <div className="text-body text-white/70 space-y-3 font-sans">
        <p className="leading-relaxed">{t('landing.challenge')}</p>
        <p className="leading-relaxed">{t('landing.description')}</p>
        <p className="leading-relaxed">{t('landing.mystery')}</p>
      </div>
    </>
  );
};