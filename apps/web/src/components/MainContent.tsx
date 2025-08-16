import type { ReactNode } from 'react';

type MainContentProps = {
  children: ReactNode;
};

export const MainContent = ({ children }: MainContentProps) => {
  return (
    <div className="flex-1 flex flex-col">
      <div className="w-full max-w-6xl mx-auto px-6 flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
};
