import { useLanguageNavigation } from '../lib/languageRouting';
import { useTranslation } from '../i18n/useTranslation';

export const LandingActionButtons = () => {
  const { navigateWithLanguage } = useLanguageNavigation();
  const { t } = useTranslation();

  const handleNewGame = () => {
    navigateWithLanguage('new-game');
  };

  const handleJoinGame = () => {
    navigateWithLanguage('join-game');
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <button
        onClick={handleNewGame}
        className="font-sans text-body font-semibold bg-green-600 hover:bg-green-700 focus:bg-green-700 text-white py-4 px-12 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-green-500/25 focus:shadow-2xl focus:shadow-green-500/25 transform hover:scale-105 hover:-translate-y-0.5 focus:scale-105 focus:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-green-400/50 transition-all duration-300"
      >
        {t('landing.newGame')}
      </button>
      <button
        onClick={handleJoinGame}
        className="font-sans text-body font-semibold bg-blue-600 hover:bg-blue-700 focus:bg-blue-700 text-white py-4 px-12 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-blue-500/25 focus:shadow-2xl focus:shadow-blue-500/25 transform hover:scale-105 hover:-translate-y-0.5 focus:scale-105 focus:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-blue-400/50 transition-all duration-300"
      >
        {t('landing.joinGame')}
      </button>
    </div>
  );
};