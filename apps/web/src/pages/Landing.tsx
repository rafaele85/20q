import { useLanguageNavigation } from '../lib/languageRouting';
import { TopLanguageSelector } from '../components/TopLanguageSelector';
import { useTranslation } from '../i18n/useTranslation';

export const Landing = () => {
  const { navigateWithLanguage } = useLanguageNavigation();
  const { t } = useTranslation();

  const handleNewGame = () => {
    navigateWithLanguage('new-game');
  };

  const handleJoinGame = () => {
    navigateWithLanguage('join-game');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 flex items-center justify-center relative">
      {/* Radial glow behind hero card */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      </div>
      {/* Language selector in top right */}
      <div className="absolute top-4 right-4 z-20">
        <TopLanguageSelector />
      </div>

      <div className="text-center max-w-2xl mx-auto px-6 relative z-10">
        {/* Main Content with Glassmorphism */}
        <div className="bg-white/10 backdrop-blur-md border border-white/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-2xl pointer-events-none"></div>
          
          {/* Content wrapper */}
          <div className="relative z-10">
          {/* Game Title and Description */}
          <h1 className="text-8xl font-bold text-white mb-8">
            {t('landing.title')}
          </h1>
          <div className="text-base text-white/70 mb-12 leading-relaxed space-y-2">
            <p>{t('landing.challenge')}</p>
            <p>{t('landing.description')}</p>
            <p>{t('landing.mystery')}</p>
          </div>

        {/* Basic Rules */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 mb-12 text-left border border-white/10">
          <h3 className="text-xl font-semibold text-white mb-4">{t('landing.howToPlay')}</h3>
          <ul className="space-y-2 text-white/80">
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              {t('landing.rule1')}
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              {t('landing.rule2')}
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              {t('landing.rule3')}
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              {t('landing.rule4')}
            </li>
          </ul>
        </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleNewGame}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-12 rounded-2xl text-xl shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {t('landing.newGame')}
            </button>
            <button
              onClick={handleJoinGame}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-12 rounded-2xl text-xl shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {t('landing.joinGame')}
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};
