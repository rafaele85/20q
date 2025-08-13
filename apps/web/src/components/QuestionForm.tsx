import React from 'react';

type QuestionFormProps = {
  question: string;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  validationError?: { error: string; issues: string[] } | null;
  isProcessing?: boolean;
};

export const QuestionForm = ({
  question,
  onQuestionChange,
  onSubmit,
  disabled,
  validationError,
  isProcessing = false,
}: QuestionFormProps) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const hasValidationError = validationError !== null;
  const inputBorderColor = hasValidationError 
    ? 'border-red-400 focus:ring-red-400' 
    : 'border-white border-opacity-30 focus:ring-blue-400';

  return (
    <div className="mt-3 space-y-3">
      <textarea
        rows={2}
        placeholder="Ask your question (e.g., Is it alive? Is it apple?)"
        value={question}
        onChange={(e) => onQuestionChange(e.target.value)}
        onKeyPress={handleKeyPress}
        className={`w-full px-3 py-2 rounded bg-white bg-opacity-20 border text-white placeholder-gray-300 focus:outline-none focus:ring-2 text-sm resize-none ${inputBorderColor}`}
        maxLength={200}
      />
      
      {validationError && (
        <div className="bg-red-600 bg-opacity-80 text-white text-xs p-2 rounded">
          <div className="font-semibold">{validationError.error}</div>
          {validationError.issues.length > 0 && (
            <ul className="mt-1 space-y-1">
              {validationError.issues.map((issue, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-1">•</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      
      <button
        onClick={onSubmit}
        disabled={disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded text-sm transition-colors flex items-center justify-center"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Processing...
          </>
        ) : (
          'Ask Question'
        )}
      </button>
    </div>
  );
};
