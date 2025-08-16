type QuestionBubbleProps = {
  question: string;
  isCurrentUser: boolean;
};

export const QuestionBubble = ({ question, isCurrentUser }: QuestionBubbleProps) => {
  return (
    <div className={`px-3 py-2 rounded-lg ${
      isCurrentUser 
        ? 'bg-blue-600 text-white' 
        : 'bg-gray-700 text-gray-100'
    }`}>
      <p className="text-sm">{question}</p>
    </div>
  );
};
