type JoinRoomFormProps = {
  playerName: string;
  joinCode: string;
  connected: boolean;
  onPlayerNameChange: (value: string) => void;
  onJoinCodeChange: (value: string) => void;
  onSubmit: () => void;
};

const JoinRoomForm = ({ 
  playerName, 
  joinCode, 
  connected, 
  onPlayerNameChange, 
  onJoinCodeChange, 
  onSubmit, 
}: JoinRoomFormProps) => {
  const disabled = !connected || !joinCode.trim() || !playerName.trim();

  return (
    <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 max-w-md mx-auto">
      <h3 className="text-white text-lg font-semibold mb-4">Join Existing Room</h3>
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Your name"
          value={playerName}
          onChange={(e) => onPlayerNameChange(e.target.value)}
          className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="text"
          placeholder="Room code (e.g. ABC123)"
          value={joinCode}
          onChange={(e) => onJoinCodeChange(e.target.value.toUpperCase())}
          maxLength={6}
          className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={onSubmit}
          disabled={disabled}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition-colors"
        >
          Join Room
        </button>
      </div>
    </div>
  );
};

export default JoinRoomForm;
