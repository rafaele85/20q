type GameResultModalProps = {
  gameResult: {
    type: 'win' | 'lose';
    winner?: string;
    secretWord: string;
  } | null;
  onClose: () => void;
};

export const GameResultModal = ({ gameResult, onClose }: GameResultModalProps) => {
  if (!gameResult) {
return null;
}

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {gameResult.type === 'win' ? (
            <>
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">You Won!</h2>
              <p className="text-gray-700 mb-4">
                <span className="font-semibold">{gameResult.winner}</span> correctly guessed: 
                <span className="font-bold text-blue-600"> {gameResult.secretWord}</span>
              </p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">😔</div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">You Lost!</h2>
              <p className="text-gray-700 mb-4">
                You ran out of questions. The answer was: 
                <span className="font-bold text-blue-600"> {gameResult.secretWord}</span>
              </p>
            </>
          )}
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};
