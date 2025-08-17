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
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
      {/* Language selector in top right */}
      <div className="absolute top-4 right-4">
        <TopLanguageSelector />
      </div>

      <div className="text-center max-w-2xl mx-auto px-6">
        {/* Main Content with Border */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-8 shadow-lg">
          {/* Game Title and Description */}
          <h1 className="text-8xl font-bold text-white mb-4">
            {t('landing.title')}
          </h1>
          <h2 className="text-3xl text-white/80 mb-8">
            {t('landing.subtitle')}
          </h2>
          <div className="text-base text-white/70 mb-12 leading-relaxed space-y-2">
            <p>{t('landing.challenge')}</p>
            <p>{t('landing.description')}</p>
            <p>{t('landing.mystery')}</p>
          </div>

        {/* Basic Rules */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-12 text-left">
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
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-12 rounded-lg text-xl shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {t('landing.newGame')}
            </button>
            <button
              onClick={handleJoinGame}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-12 rounded-lg text-xl shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {t('landing.joinGame')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
