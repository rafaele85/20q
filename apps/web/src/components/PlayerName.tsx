type PlayerNameProps = {
  playerName: string;
  isCurrentUser: boolean;
};

export const PlayerName = ({ playerName, isCurrentUser }: PlayerNameProps) => {
  return (
    <div className={`text-xs text-gray-400 mb-1 ${isCurrentUser ? 'text-right' : 'text-left'}`}>
      {playerName}
    </div>
  );
};
