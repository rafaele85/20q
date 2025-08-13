import type { ReactNode } from 'react';

type MainContentProps = {
  children: ReactNode;
};

export const MainContent = ({ children }: MainContentProps) => {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-6">
        {children}
      </div>
    </div>
  );
};
