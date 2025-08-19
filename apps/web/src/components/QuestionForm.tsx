import React from 'react';
import { useTranslation } from '../i18n/useTranslation';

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
  const { t } = useTranslation();
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const hasValidationError = validationError !== null;

  return (
    <div className="space-y-3">
      {/* Chat-style input container */}
      <div className={`flex items-end gap-3 p-3 rounded-lg bg-white/10 backdrop-blur-sm border ${
        hasValidationError ? 'border-red-400' : 'border-white/20'
      }`}>
        {/* Text input */}
        <div className="flex-1">
          <textarea
            rows={1}
            placeholder={t('game.questionPlaceholder')}
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border-0 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm resize-none max-h-20"
            maxLength={200}
            style={{ minHeight: '2.5rem' }}
          />
          
          {/* Character count */}
          <div className="text-xs text-gray-400 mt-1 text-right">
            {question.length}/200
          </div>
        </div>
        
        {/* Send button */}
        <button
          onClick={onSubmit}
          disabled={disabled}
          className="flex-shrink-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg shadow-md hover:shadow-lg hover:shadow-blue-500/25 transform hover:scale-105 hover:-translate-y-0.5 disabled:hover:scale-100 disabled:hover:translate-y-0 disabled:hover:shadow-md transition-all duration-300 flex items-center justify-center"
        >
          {isProcessing ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>
      
      {/* Validation error */}
      {validationError && (
        <div className="bg-red-600/80 backdrop-blur-sm text-white text-xs p-3 rounded-lg border border-red-400/30">
          <div className="font-semibold">{validationError.error}</div>
          {validationError.issues.length > 0 && (
            <ul className="mt-2 space-y-1">
              {validationError.issues.map((issue, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
