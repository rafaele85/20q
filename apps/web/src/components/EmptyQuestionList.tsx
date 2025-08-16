export const EmptyQuestionList = () => {
  return (
    <div className="flex-1 flex flex-col bg-white/5 rounded-lg backdrop-blur-sm border border-white/10 p-4">
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-400 text-sm text-center">
          No questions yet.<br />
          Start the conversation by asking your first question!
        </p>
      </div>
    </div>
  );
};
