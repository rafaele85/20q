type StepIconProps = {
  type: 'question' | 'timer' | 'check';
  size?: 'small' | 'large';
};

export const StepIcon = ({ type, size = 'large' }: StepIconProps) => {
  const iconSize = size === 'small' ? 'w-4 h-4' : 'w-6 h-6';
  
  const icons = {
    question: (
      <svg className={`${iconSize} text-blue-300 animate-pulse`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    timer: (
      <svg className={`${iconSize} text-green-300 animate-spin`} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ animationDuration: '4s' }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    check: (
      <svg className={`${iconSize} text-purple-300 animate-bounce`} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ animationDuration: '3s' }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return icons[type];
};