import { useLanguageNavigation } from '../lib/languageRouting';
import { TopLanguageSelector } from '../components/TopLanguageSelector';
import { HowToPlaySection } from '../components/HowToPlaySection';
import { AnimatedMagnifyingGlass } from '../components/AnimatedMagnifyingGlass';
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
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 relative">
      {/* Radial glow behind hero card */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      </div>
      
      {/* Fixed top navigation */}
      <div className="absolute top-6 right-6 z-20">
        <TopLanguageSelector />
      </div>
      
      {/* Page container with max-width constraint */}
      <div className="min-h-screen max-w-[1200px] mx-auto relative z-10">
        {/* 12-column grid with 24px gutters */}
        <div className="grid grid-cols-12 gap-6 px-6 py-8 min-h-screen">
          {/* Centered content spanning most columns */}
          <div className="col-span-12 lg:col-start-2 lg:col-span-10 xl:col-start-3 xl:col-span-8 self-center">
            <div className="text-center w-full max-w-[768px] mx-auto px-6">
          {/* Main Content with Glassmorphism */}
          <div className="bg-white/10 backdrop-blur-md border border-white/30 rounded-xl p-8 shadow-2xl relative overflow-hidden">
            {/* Subtle inner glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-xl pointer-events-none"></div>
            
            {/* Content wrapper */}
            <div className="relative z-10">
              {/* Game Title and Description */}
              <div className="relative">
                <h1 className="font-display text-8xl font-black text-white mb-8 tracking-tight">
                  {t('landing.title')}
                </h1>
                {/* Animated mascot positioned near title */}
                <div className="absolute -top-4 -right-8 opacity-80">
                  <AnimatedMagnifyingGlass />
                </div>
              </div>
              <div className="text-body text-white/70 mb-12 space-y-3 font-sans">
                <p className="leading-relaxed">{t('landing.challenge')}</p>
                <p className="leading-relaxed">{t('landing.description')}</p>
                <p className="leading-relaxed">{t('landing.mystery')}</p>
              </div>

              {/* How to Play Section */}
              <HowToPlaySection />

              {/* Action Buttons */}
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
            </div>
          </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
