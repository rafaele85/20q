type LoseModalProps = {
  isOpen: boolean;
  secretWord: string;
  onContinue: () => void;
};

export const LoseModal = ({
  isOpen,
  secretWord,
  onContinue,
}: LoseModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-pulse">
      <div className="bg-gradient-to-br from-red-600 to-rose-700 p-8 rounded-2xl shadow-2xl border border-red-400/30 max-w-md w-full mx-4 animate-bounce">
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">😔</div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">
              You Lost!
            </h2>
            <p className="text-red-100 text-lg">
              Correct answer: <span className="font-bold text-white">{secretWord}</span>
            </p>
          </div>

          <button
            onClick={onContinue}
            className="w-full bg-white/20 hover:bg-white/30 text-white font-semibold py-3 px-6 rounded-lg transition-colors border border-white/20 hover:border-white/30"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};