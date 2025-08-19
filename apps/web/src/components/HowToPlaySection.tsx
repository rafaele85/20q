import { Disclosure } from '@headlessui/react';
import { useTranslation } from '../i18n/useTranslation';
import { HowToPlayStep } from './HowToPlayStep';
import { StepIcon } from './StepIcon';

export const HowToPlaySection = () => {
  const { t } = useTranslation();

  return (
    <Disclosure as="div" className="mb-12" defaultOpen={true}>
      <Disclosure.Button className="flex items-center justify-between w-full bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-left border border-white/10 hover:bg-white/10 transition-colors">
        <h3 className="font-display text-title text-white">{t('landing.howToPlay')}</h3>
        <svg className="w-5 h-5 text-white/60 ui-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </Disclosure.Button>
      
      <Disclosure.Panel className="mt-4 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <HowToPlayStep
            icon={<StepIcon type="question" />}
            stepNumber={1}
            description={t('landing.rule1')}
            colorClass="bg-blue-500/20"
          />
          
          <HowToPlayStep
            icon={<StepIcon type="timer" />}
            stepNumber={2}
            description={t('landing.rule2')}
            colorClass="bg-green-500/20"
          />
          
          <HowToPlayStep
            icon={<StepIcon type="check" />}
            stepNumber={3}
            description={t('landing.rule3')}
            colorClass="bg-purple-500/20"
          />
        </div>
        
        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-center text-white/70 font-sans text-small">{t('landing.rule4')}</p>
        </div>
      </Disclosure.Panel>
    </Disclosure>
  );
};