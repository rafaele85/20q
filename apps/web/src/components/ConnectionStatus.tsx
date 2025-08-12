type ConnectionStatusProps = {
  connected: boolean;
};

const ConnectionStatus = ({ connected }: ConnectionStatusProps) => {
  return (
    <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
      connected 
        ? 'bg-green-600 text-white' 
        : 'bg-red-600 text-white'
    }`}>
      <div className={`w-2 h-2 rounded-full mr-2 ${
        connected ? 'bg-green-300' : 'bg-red-300'
      }`} />
      {connected ? 'Connected to server' : 'Disconnected'}
    </div>
  );
};

export default ConnectionStatus;
