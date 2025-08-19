export const AnimatedMagnifyingGlass = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        {/* Magnifying glass icon with CSS animation */}
        <svg
          className="w-12 h-12 text-blue-300/60 animate-pulse"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        
        {/* Floating search sparkles */}
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-300 rounded-full animate-ping opacity-75"></div>
        <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-blue-300 rounded-full animate-ping-delayed-500 opacity-60"></div>
        <div className="absolute top-0 left-0 w-1 h-1 bg-purple-300 rounded-full animate-ping-delayed-1000 opacity-50"></div>
      </div>
    </div>
  );
};