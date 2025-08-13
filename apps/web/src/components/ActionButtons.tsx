type ActionButtonsProps = {
  connected: boolean;
  onCreateRoom: (hostNickname: string, avatar: string) => void;
  onPing: () => void;
};

export const ActionButtons = ({
 connected, onCreateRoom, onPing, 
}: ActionButtonsProps) => {
  return (
    <div className="space-x-4">
      <button 
        onClick={onCreateRoom}
        disabled={!connected}
        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
      >
        Create Room
      </button>
      <button 
        onClick={onPing}
        disabled={!connected}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
      >
        Test Ping
      </button>
    </div>
  );
};
