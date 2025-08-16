type ChatHeaderProps = {
  questionCount: number;
};

export const ChatHeader = ({ questionCount }: ChatHeaderProps) => {
  return (
    <div className="px-4 py-3 border-b border-white/10">
      <p className="text-white text-sm font-medium">Question History</p>
      <p className="text-gray-400 text-xs">{questionCount} questions asked</p>
    </div>
  );
};
