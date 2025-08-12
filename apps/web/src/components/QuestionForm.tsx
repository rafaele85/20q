import React from 'react';

type QuestionFormProps = {
  question: string;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
};

const QuestionForm = ({
  question,
  onQuestionChange,
  onSubmit,
  disabled,
}: QuestionFormProps) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSubmit();
    }
  };

  return (
    <div className="mt-3 space-y-2">
      <input
        type="text"
        placeholder="Ask your question (e.g., Is it alive? Is it apple?)"
        value={question}
        onChange={(e) => onQuestionChange(e.target.value)}
        onKeyPress={handleKeyPress}
        className="w-full px-3 py-2 rounded bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
        maxLength={200}
      />
      <button
        onClick={onSubmit}
        disabled={disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded text-sm transition-colors"
      >
        Ask Question
      </button>
    </div>
  );
};

export default QuestionForm;
