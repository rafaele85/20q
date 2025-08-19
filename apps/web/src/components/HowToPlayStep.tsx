import { type ReactNode } from 'react';

type HowToPlayStepProps = {
  icon: ReactNode;
  stepNumber: number;
  description: string;
  colorClass: string;
};

export const HowToPlayStep = ({ icon, stepNumber, description, colorClass }: HowToPlayStepProps) => {
  return (
    <div className="text-center">
      <div className={`w-12 h-12 mx-auto rounded-full ${colorClass} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h4 className="font-display text-title text-white mb-2">Step {stepNumber}</h4>
      <p className="text-white/80 font-sans text-small">{description}</p>
    </div>
  );
};