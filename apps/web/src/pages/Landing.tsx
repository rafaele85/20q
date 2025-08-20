import { TopLanguageSelector } from '../components/TopLanguageSelector';
import { HowToPlaySection } from '../components/HowToPlaySection';
import { GameTitleSection } from '../components/GameTitleSection';
import { LandingActionButtons } from '../components/LandingActionButtons';

export const Landing = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 flex flex-col items-start pt-6">
      {/* Top row: Language selector on right, main content centered */}
      <div className="w-full max-w-[1200px] mx-auto flex justify-between items-start px-6">
        {/* Main content card - left/center aligned */}
        <div className="flex-1 grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-start-2 lg:col-span-10 xl:col-start-3 xl:col-span-8 flex justify-center">
            <div className="w-full text-center max-w-[768px] mx-auto">
              <div className="bg-white/10 backdrop-blur-md border border-white/30 rounded-xl p-8 shadow-2xl overflow-hidden">
                {/* Content with consistent spacing */}
                <div className="space-y-8">
                  <GameTitleSection />
                  <HowToPlaySection />
                  <LandingActionButtons />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Top navigation - right aligned */}
        <div className="flex-shrink-0">
          <TopLanguageSelector />
        </div>
      </div>
    </div>
  );
};
