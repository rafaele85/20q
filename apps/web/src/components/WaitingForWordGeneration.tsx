export const WaitingForWordGeneration = () => {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="p-8 bg-orange-600/20 border border-orange-400/30 rounded-lg text-center">
        <div className="flex items-center justify-center text-orange-200 text-lg font-medium">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-400 mr-3"></div>
          🎲 Generating secret word...
        </div>
      </div>
    </div>
  );
};
