export const PendingQuestionSpinner = () => {
  return (
    <span className="text-yellow-200 font-semibold flex items-center">
      → <div className="animate-spin rounded-full h-2 w-2 border-b-2 border-yellow-400 ml-1"></div>
    </span>
  );
};